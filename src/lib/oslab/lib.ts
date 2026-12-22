// Linux va operatsion tizimlar kursi laboratoriyasi: ```os run bloklarida `os` nomi bilan tayyor turadigan kutubxona.
// Bu fayl brauzer worker'iga JS matn sifatida qo'shiladi (scripts/build-labs.mjs -> prelude.generated.ts),
// shuning uchun bu yerda import yo'q (labkit prelude'da shu fayldan oldin turadi) va hamma narsa bitta `os` obyekti ichida.
//
// Hammasi deterministik o'quv modellari (real kernel kodi emas):
//   - jadvallar: x86-64 syscall raqamlari, signal'lar, errno, CFS nice -> weight;
//   - sched: FIFO, SJF, STCF, RR, priority, MLFQ, CFS, EEVDF, SCHED_FIFO/RR, ko'p yadro, cgroup cpu.max; Gantt;
//   - vm: virtual manzilni bo'laklash, ko'p darajali page table, TLB, page replacement (FIFO, LRU, Clock, OPT);
//   - mm: butun xotira tizimi modeli (demand paging, COW, page cache, swap, overcommit, OOM killer, memory cgroup);
//   - mem: buddy allocator, slab, malloc (free list);
//   - fs: inode'li fayl tizimi, ruxsatlar, link'lar, page cache + fsync, journal va crash;
//   - Kernel: jarayonlar (fork/exec/wait/exit), fd jadvali, pipe, signal, sessiya, PID namespace, strace uslubidagi trace;
//   - threads: interleaving'larni sanab chiqish (race, deadlock), litmus testlar (SC va x86-TSO);
//   - baytlar: ELF, ext4 superblock va inode, /proc fayllari, ruxsat bitlari, capabilities, classic BPF (seccomp).

import { labkit } from "../labkit";

export const os = (() => {
  const { hex, toHex, ascii, fromAscii, concat, hexdump, Reader, Writer, table, plot, prng } = labkit;
  type Bytes = Uint8Array;
  // Dastur generatorlarida `yield` natijasi (syscall qiymati) foydalanuvchi kodida erkin ishlatiladi.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  type Yielded = any;

  // ---------------------------------------------------------------- umumiy
  /** Suzuvchi nuqta shovqinini olib tashlash: 0.1 + 0.2 -> 0.3. */
  const r3 = (x: number) => Math.round(x * 1000) / 1000;
  const fail = (where: string, msg: string): never => {
    throw new Error(`os.${where}: ${msg}`);
  };

  // ---------------------------------------------------------------- jadvallar
  /** x86-64 syscall raqamlari (asm/unistd_64.h dan, eng ko'p uchraydiganlari). */
  const SYSCALLS: Record<string, number> = {
    read: 0, write: 1, open: 2, close: 3, stat: 4, fstat: 5, poll: 7, lseek: 8, mmap: 9, mprotect: 10, munmap: 11, brk: 12,
    rt_sigaction: 13, rt_sigprocmask: 14, ioctl: 16, pread64: 17, access: 21, pipe: 22, select: 23, sched_yield: 24, mremap: 25,
    msync: 26, mincore: 27, madvise: 28, shmget: 29, shmat: 30, dup: 32, dup2: 33, pause: 34, nanosleep: 35, getpid: 39,
    sendfile: 40, socket: 41, connect: 42, accept: 43, sendmsg: 46, recvmsg: 47, bind: 49, listen: 50, socketpair: 53,
    clone: 56, fork: 57, vfork: 58, execve: 59, exit: 60, wait4: 61, kill: 62, uname: 63, semget: 64, fcntl: 72, flock: 73,
    fsync: 74, fdatasync: 75, ftruncate: 77, getcwd: 79, chdir: 80, rename: 82, mkdir: 83, rmdir: 84, link: 86, unlink: 87,
    symlink: 88, readlink: 89, chmod: 90, chown: 92, umask: 95, getrlimit: 97, sysinfo: 99, getuid: 102, getgid: 104,
    setuid: 105, geteuid: 107, setpgid: 109, getppid: 110, setsid: 112, getpgid: 121, capget: 125, capset: 126,
    sched_setscheduler: 144, mlock: 149, pivot_root: 155, prctl: 157, setrlimit: 160, mount: 165, umount2: 166, gettid: 186,
    futex: 202, sched_setaffinity: 203, epoll_create: 213, getdents64: 217, clock_gettime: 228, exit_group: 231,
    epoll_wait: 232, epoll_ctl: 233, tgkill: 234, openat: 257, newfstatat: 262, pselect6: 270, ppoll: 271, unshare: 272,
    splice: 275, timerfd_create: 283, signalfd4: 289, eventfd2: 290, epoll_create1: 291, dup3: 292, pipe2: 293,
    inotify_init1: 294, perf_event_open: 298, prlimit64: 302, setns: 308, seccomp: 317, memfd_create: 319, bpf: 321,
    execveat: 322, userfaultfd: 323, statx: 332, io_uring_setup: 425, io_uring_enter: 426, pidfd_open: 434, clone3: 435,
    close_range: 436, openat2: 437, faccessat2: 439, landlock_create_ruleset: 444,
  };
  const SYSCALL_NAMES: Record<number, string> = Object.fromEntries(Object.entries(SYSCALLS).map(([k, v]) => [v, k]));

  type SigAction = "term" | "core" | "ign" | "stop" | "cont";
  /** x86-64 Linux signal'lari: raqam va default harakat (signal(7)). */
  const SIGNALS: Record<string, { n: number; action: SigAction }> = {
    SIGHUP: { n: 1, action: "term" }, SIGINT: { n: 2, action: "term" }, SIGQUIT: { n: 3, action: "core" },
    SIGILL: { n: 4, action: "core" }, SIGTRAP: { n: 5, action: "core" }, SIGABRT: { n: 6, action: "core" },
    SIGBUS: { n: 7, action: "core" }, SIGFPE: { n: 8, action: "core" }, SIGKILL: { n: 9, action: "term" },
    SIGUSR1: { n: 10, action: "term" }, SIGSEGV: { n: 11, action: "core" }, SIGUSR2: { n: 12, action: "term" },
    SIGPIPE: { n: 13, action: "term" }, SIGALRM: { n: 14, action: "term" }, SIGTERM: { n: 15, action: "term" },
    SIGSTKFLT: { n: 16, action: "term" }, SIGCHLD: { n: 17, action: "ign" }, SIGCONT: { n: 18, action: "cont" },
    SIGSTOP: { n: 19, action: "stop" }, SIGTSTP: { n: 20, action: "stop" }, SIGTTIN: { n: 21, action: "stop" },
    SIGTTOU: { n: 22, action: "stop" }, SIGURG: { n: 23, action: "ign" }, SIGXCPU: { n: 24, action: "core" },
    SIGXFSZ: { n: 25, action: "core" }, SIGVTALRM: { n: 26, action: "term" }, SIGPROF: { n: 27, action: "term" },
    SIGWINCH: { n: 28, action: "ign" }, SIGIO: { n: 29, action: "term" }, SIGPWR: { n: 30, action: "term" },
    SIGSYS: { n: 31, action: "core" },
  };
  const SIGNAL_NAMES: Record<number, string> = Object.fromEntries(Object.entries(SIGNALS).map(([k, v]) => [v.n, k]));
  const sigNum = (s: string | number) => (typeof s === "number" ? s : SIGNALS[s]?.n ?? fail("signal", `noma'lum signal ${s}`));
  const sigName = (n: number) => SIGNAL_NAMES[n] ?? `SIG${n}`;

  /** errno raqamlari (asm-generic/errno-base.h, errno.h). */
  const ERRNO: Record<string, number> = {
    EPERM: 1, ENOENT: 2, ESRCH: 3, EINTR: 4, EIO: 5, ENXIO: 6, E2BIG: 7, ENOEXEC: 8, EBADF: 9, ECHILD: 10, EAGAIN: 11,
    ENOMEM: 12, EACCES: 13, EFAULT: 14, ENOTBLK: 15, EBUSY: 16, EEXIST: 17, EXDEV: 18, ENODEV: 19, ENOTDIR: 20, EISDIR: 21,
    EINVAL: 22, ENFILE: 23, EMFILE: 24, ENOTTY: 25, ETXTBSY: 26, EFBIG: 27, ENOSPC: 28, ESPIPE: 29, EROFS: 30, EMLINK: 31,
    EPIPE: 32, EDOM: 33, ERANGE: 34, EDEADLK: 35, ENAMETOOLONG: 36, ENOSYS: 38, ENOTEMPTY: 39, ELOOP: 40, EOPNOTSUPP: 95,
    EADDRINUSE: 98, ECONNRESET: 104, ETIMEDOUT: 110, ECONNREFUSED: 111, EDQUOT: 122,
  };
  const ERRNO_NAMES: Record<number, string> = Object.fromEntries(Object.entries(ERRNO).map(([k, v]) => [v, k]));

  /** CFS/EEVDF: nice (-20..19) -> weight (kernel/sched/core.c sched_prio_to_weight). nice 0 = 1024. */
  const NICE_WEIGHT = [
    88761, 71755, 56483, 46273, 36291, 29154, 23254, 18705, 14949, 11916, 9548, 7620, 6100, 4904, 3906, 3121, 2501, 1991, 1586, 1277,
    1024, 820, 655, 526, 423, 335, 272, 215, 172, 137, 110, 87, 70, 56, 45, 36, 29, 23, 18, 15,
  ];
  const weightOf = (nice: number) => {
    if (!Number.isInteger(nice) || nice < -20 || nice > 19) fail("sched", `nice -20..19 oralig'ida butun son bo'lishi kerak: ${nice}`);
    return NICE_WEIGHT[nice + 20];
  };

  /** Sonni kibi/mebi/gibi ko'rinishida: 4096 -> "4.0K", 1572864 -> "1.5M" (ls -lh, free -h uslubi). */
  function human(bytes: number) {
    const u = ["B", "K", "M", "G", "T"];
    let i = 0, v = bytes;
    while (Math.abs(v) >= 1024 && i < u.length - 1) {
      v /= 1024;
      i++;
    }
    return i === 0 ? `${v}${u[0]}` : `${v.toFixed(1)}${u[i]}`;
  }

  // ---------------------------------------------------------------- sched: CPU scheduler simulyatori
  type TaskSpec = {
    name: string;
    /** Navbatga kelish vaqti, ms. */
    arrival?: number;
    /** Bitta CPU burst (ms). */
    burst?: number;
    /** Navbatma-navbat: CPU, I/O (uxlash), CPU, ... (ms). `burst` o'rniga. */
    bursts?: number[];
    nice?: number;
    /** "prio" siyosati uchun: kichik son - yuqori ustuvorlik. */
    prio?: number;
    /** Real-time ustuvorlik 1..99 (katta son - ustun). Berilsa, task SCHED_FIFO yoki SCHED_RR. */
    rt?: number;
    rtPolicy?: "fifo" | "rr";
    /** Ruxsat etilgan CPU'lar (sched_setaffinity). */
    cpus?: number[];
    /** Boshlang'ich CPU (per-CPU navbat rejimida). */
    cpu?: number;
    /** cpu.max cheklovi bor cgroup nomi. */
    cgroup?: string;
  };
  type TState = "new" | "ready" | "running" | "io" | "throttled" | "done";
  type Task = {
    spec: TaskSpec;
    name: string;
    id: number;
    arrival: number;
    phases: number[];
    phase: number;
    left: number;
    state: TState;
    weight: number;
    prio: number;
    rt: number;
    seq: number;
    cpu: number;
    vruntime: number;
    deadline: number;
    lag: number;
    level: number;
    levelUsed: number;
    wakeAt: number;
    start?: number;
    finish?: number;
    cpuTime: number;
    ioTime: number;
    throttledTime: number;
    voluntary: number;
    involuntary: number;
    migrations: number;
    sliceEnd: number;
  };
  type SchedPolicy = "fifo" | "sjf" | "stcf" | "rr" | "prio" | "mlfq" | "cfs" | "eevdf" | CustomPolicy;
  /** O'z siyosatingiz: pick tayyor task'lardan birini tanlaydi; slice - qancha ishlashi (ms, ixtiyoriy). */
  type CustomPolicy = {
    name: string;
    pick: (ready: TaskView[], ctx: { now: number; cpu: number }) => TaskView;
    slice?: (t: TaskView, ctx: { now: number; cpu: number; ready: number }) => number;
    /** Yangi task uyg'onganda ishlayotganini siqib chiqarsinmi: (yangi, joriy) => boolean. */
    preempt?: (woken: TaskView, running: TaskView) => boolean;
  };
  type TaskView = { name: string; arrival: number; remaining: number; burst: number; cpuTime: number; nice: number; prio: number; waiting: number; vruntime: number };
  type SchedOpts = {
    quantum?: number;
    cpus?: number;
    switchCost?: number;
    mlfq?: { levels?: number; quanta?: number[]; allotment?: number[]; boost?: number };
    cfs?: { latency?: number; minGranularity?: number; wakeupGranularity?: number };
    eevdf?: { baseSlice?: number; runToParity?: boolean };
    rtQuantum?: number;
    cgroups?: Record<string, { quota: number; period: number }>;
    /** Per-CPU navbatlar va har `interval` ms da load balancing. Berilmasa - bitta umumiy navbat. */
    balance?: { interval: number; migrationCost?: number };
    until?: number;
    trace?: boolean;
  };
  type Segment = { cpu: number; start: number; end: number; task: string };

  function simulate(specs: TaskSpec[], policy: SchedPolicy, opts: SchedOpts = {}) {
    const P = typeof policy === "string" ? policy : "custom";
    const valid = ["fifo", "sjf", "stcf", "rr", "prio", "mlfq", "cfs", "eevdf", "custom"];
    if (!valid.includes(P)) fail("sched.run", `noma'lum siyosat "${policy}" (${valid.slice(0, -1).join(", ")} yoki obyekt)`);
    const nCpu = opts.cpus ?? 1;
    const quantum = opts.quantum ?? 10;
    const switchCost = opts.switchCost ?? 0;
    const levels = opts.mlfq?.levels ?? 3;
    const quanta = opts.mlfq?.quanta ?? Array.from({ length: levels }, (_, i) => 10 * 2 ** i);
    const allot = opts.mlfq?.allotment ?? quanta;
    const boostEvery = opts.mlfq?.boost ?? Infinity;
    const latency = opts.cfs?.latency ?? 6;
    const minGran = opts.cfs?.minGranularity ?? 0.75;
    const wakeGran = opts.cfs?.wakeupGranularity ?? 1;
    const baseSlice = opts.eevdf?.baseSlice ?? 3;
    const runToParity = opts.eevdf?.runToParity ?? true;
    const rtQuantum = opts.rtQuantum ?? 100;
    const until = opts.until ?? Infinity;
    const perCpu = !!opts.balance;
    const logs: string[] = [];
    const log = (t: number, msg: string) => {
      if (opts.trace) logs.push(`${String(r3(t)).padStart(7)}  ${msg}`);
    };

    const names = new Set<string>();
    const tasks: Task[] = specs.map((s, id) => {
      if (!s.name) fail("sched.run", "har task'da name bo'lishi kerak");
      if (names.has(s.name)) fail("sched.run", `task nomi takrorlangan: ${s.name}`);
      names.add(s.name);
      const phases = s.bursts ?? (s.burst !== undefined ? [s.burst] : fail("sched.run", `${s.name}: burst yoki bursts kerak`));
      if (!phases.length || phases.some((x) => !(x > 0))) fail("sched.run", `${s.name}: burst'lar musbat bo'lishi kerak`);
      if (phases.length % 2 === 0) fail("sched.run", `${s.name}: bursts toq uzunlikda bo'lishi kerak: [CPU, I/O, CPU, ..., CPU]`);
      if (s.cpus?.some((c) => c < 0 || c >= nCpu)) fail("sched.run", `${s.name}: cpus ichida 0..${nCpu - 1} dan tashqari CPU bor`);
      if (s.cgroup && !opts.cgroups?.[s.cgroup]) fail("sched.run", `${s.name}: cgroup "${s.cgroup}" opts.cgroups ichida yo'q`);
      return {
        spec: s, name: s.name, id, arrival: s.arrival ?? 0, phases, phase: 0, left: phases[0], state: "new" as TState,
        weight: weightOf(s.nice ?? 0), prio: s.prio ?? 0, rt: s.rt ?? 0, seq: 0, cpu: s.cpu ?? -1, vruntime: 0, deadline: 0,
        lag: 0, level: 0, levelUsed: 0, wakeAt: 0, cpuTime: 0, ioTime: 0, throttledTime: 0, voluntary: 0, involuntary: 0,
        migrations: 0, sliceEnd: Infinity,
      };
    });
    type Cpu = { id: number; cur: Task | null; last: Task | null; busyUntil: number; minV: number; lastSegStart: number; resched: boolean };
    const cpus: Cpu[] = Array.from({ length: nCpu }, (_, id) => ({ id, cur: null, last: null, busyUntil: 0, minV: 0, lastSegStart: 0, resched: true }));
    const groups = Object.fromEntries(
      Object.entries(opts.cgroups ?? {}).map(([k, g]) => [k, { ...g, left: g.quota, nrPeriods: 0, nrThrottled: 0, throttledTime: 0, throttled: false }]),
    );
    const timeline: Segment[] = [];
    const waits: { task: string; kind: "io" | "throttled"; start: number; end: number }[] = [];
    let seq = 0;
    let now = 0;
    let migrations = 0;
    let nextBoost = boostEvery;
    let nextBalance = opts.balance?.interval ?? Infinity;
    let nextPeriod = Math.min(Infinity, ...Object.values(groups).map((g) => g.period));

    const allowed = (t: Task, c: number) => !t.spec.cpus || t.spec.cpus.includes(c);
    const runnable = (c?: number) => tasks.filter((t) => (t.state === "ready" || t.state === "running") && (c === undefined || !perCpu || t.cpu === c));
    const ready = (c: Cpu) => tasks.filter((t) => t.state === "ready" && allowed(t, c.id) && (!perCpu || t.cpu === c.id));
    const fair = P === "cfs" || P === "eevdf";
    // EEVDF: V - runnable task'larning vazn bo'yicha o'rtacha vruntime'i (avg_vruntime).
    const avgV = (c: Cpu, skip?: Task) => {
      const rs = runnable(c.id).filter((t) => !t.rt && t !== skip);
      if (!rs.length) return c.minV;
      const w = rs.reduce((s, t) => s + t.weight, 0);
      return rs.reduce((s, t) => s + t.weight * t.vruntime, 0) / w;
    };
    const view = (t: Task): TaskView => ({
      name: t.name, arrival: t.arrival, remaining: r3(t.left), burst: t.phases[t.phase], cpuTime: r3(t.cpuTime),
      nice: t.spec.nice ?? 0, prio: t.prio, waiting: r3(now - (t.wakeAt ?? 0)), vruntime: r3(t.vruntime),
    });

    const placeCpu = (t: Task) => {
      if (!perCpu) return;
      if (t.cpu >= 0 && allowed(t, t.cpu)) return;
      // Eng kam yuklangan ruxsat etilgan CPU (select_task_rq soddalashtirilgan).
      let best = -1, load = Infinity;
      for (const c of cpus) {
        if (!allowed(t, c.id)) continue;
        const l = runnable(c.id).length;
        if (l < load) [best, load] = [c.id, l];
      }
      t.cpu = best;
    };
    const vsliceOf = (t: Task) => (baseSlice * 1024) / t.weight;
    const enqueue = (t: Task, how: "new" | "wake" | "preempt" | "unthrottle") => {
      t.state = "ready";
      t.seq = seq++;
      t.wakeAt = now;
      placeCpu(t);
      if (t.rt) return;
      const c = cpus[Math.max(0, t.cpu)];
      if (P === "cfs") {
        if (how === "new") t.vruntime = Math.max(t.vruntime, c.minV);
        else if (how === "wake") t.vruntime = Math.max(t.vruntime, c.minV - latency / 2);
      } else if (P === "eevdf" && (how === "new" || how === "wake")) {
        // Joylashtirish: lag saqlanadi (yangi task'da 0), v = V - lag; yangi so'rov: deadline = v + vslice.
        // place_entity kabi: V task'ning o'zisiz olinadi, lag esa (W + w) / W ga kattalashtiriladi,
        // chunki task qo'shilgach V uning tomoniga siljiydi va lag shu siljishdan keyin saqlanishi kerak.
        const W = runnable(c.id).filter((x) => !x.rt && x !== t).reduce((s, x) => s + x.weight, 0);
        const lag = how === "new" || W === 0 ? 0 : (t.lag * (W + t.weight)) / W;
        t.vruntime = avgV(c, t) - lag;
        t.deadline = t.vruntime + vsliceOf(t);
      }
    };
    const preemptCheck = (w: Task) => {
      for (const c of cpus) {
        const cur = c.cur;
        if (!allowed(w, c.id) || (perCpu && w.cpu !== c.id)) continue;
        if (!cur) {
          c.resched = true;
          return;
        }
        let yes = false;
        if (w.rt || cur.rt) yes = w.rt > cur.rt;
        else if (P === "stcf") yes = w.left < cur.left;
        else if (P === "prio") yes = w.prio < cur.prio;
        else if (P === "mlfq") yes = w.level < cur.level;
        else if (P === "cfs") yes = cur.vruntime - w.vruntime > wakeGran;
        else if (P === "eevdf") yes = !runToParity && w.vruntime <= avgV(c) && w.deadline < cur.deadline;
        else if (P === "custom" && typeof policy !== "string" && policy.preempt) yes = policy.preempt(view(w), view(cur));
        if (yes) {
          c.resched = true;
          log(now, `${w.name} uyg'ondi va CPU${c.id} da ${cur.name} ni siqib chiqaradi`);
          return;
        }
      }
    };
    const stopRunning = (c: Cpu, why: "preempt" | "block" | "done" | "throttle") => {
      const t = c.cur!;
      if (now > c.lastSegStart) timeline.push({ cpu: c.id, start: r3(c.lastSegStart), end: r3(now), task: t.name });
      c.cur = null;
      c.last = t;
      c.resched = true;
      if (why === "preempt") {
        t.involuntary++;
        enqueue(t, "preempt");
      } else if (why === "block" || why === "done") t.voluntary++;
      if (P === "eevdf" && !t.rt) t.lag = avgV(c) - t.vruntime;
    };
    const sliceFor = (t: Task, c: Cpu) => {
      if (t.rt) return t.spec.rtPolicy === "rr" ? rtQuantum : Infinity;
      switch (P) {
        case "rr":
          return quantum;
        case "mlfq":
          return Math.max(0, allot[t.level] - t.levelUsed);
        case "cfs": {
          const rs = runnable(c.id).filter((x) => !x.rt);
          const W = rs.reduce((s, x) => s + x.weight, 0) || t.weight;
          const period = Math.max(latency, rs.length * minGran);
          return Math.max(minGran, (period * t.weight) / W);
        }
        case "eevdf":
          return Math.max(0, ((t.deadline - t.vruntime) * t.weight) / 1024);
        case "custom":
          return typeof policy !== "string" && policy.slice ? policy.slice(view(t), { now, cpu: c.id, ready: ready(c).length }) : Infinity;
        default:
          return Infinity;
      }
    };
    const pick = (c: Cpu): Task | undefined => {
      const rs = ready(c);
      if (!rs.length) return undefined;
      const by = (key: (t: Task) => number) => rs.reduce((a, b) => (key(b) < key(a) || (key(b) === key(a) && b.seq < a.seq) ? b : a));
      const rts = rs.filter((t) => t.rt);
      if (rts.length) return rts.reduce((a, b) => (b.rt > a.rt || (b.rt === a.rt && b.seq < a.seq) ? b : a));
      switch (P) {
        case "fifo":
        case "rr":
          return by((t) => t.seq);
        case "sjf":
        case "stcf":
          return by((t) => t.left);
        case "prio":
          return by((t) => t.prio);
        case "mlfq":
          return by((t) => t.level * 1e9 + t.seq);
        case "cfs":
          return by((t) => t.vruntime);
        case "eevdf": {
          const V = avgV(c);
          const elig = rs.filter((t) => t.vruntime <= V + 1e-9);
          const pool = elig.length ? elig : rs;
          return pool.reduce((a, b) => (b.deadline < a.deadline || (b.deadline === a.deadline && b.seq < a.seq) ? b : a));
        }
        default: {
          const v = (policy as CustomPolicy).pick(rs.map(view), { now, cpu: c.id });
          const t = rs.find((x) => x.name === v?.name);
          if (!t) fail("sched.run", `custom pick() tayyor task'lardan birini qaytarishi kerak (qaytdi: ${JSON.stringify(v?.name)})`);
          return t;
        }
      }
    };
    const dispatch = (c: Cpu) => {
      c.resched = false;
      const t = pick(c);
      if (!t) return;
      if (c.last && c.last !== t && switchCost > 0) {
        c.busyUntil = now + switchCost;
        timeline.push({ cpu: c.id, start: r3(now), end: r3(now + switchCost), task: "(switch)" });
      } else c.busyUntil = now;
      t.state = "running";
      if (t.start === undefined) t.start = c.busyUntil;
      if (P === "eevdf" && !t.rt && t.deadline - t.vruntime <= 1e-9) t.deadline = t.vruntime + vsliceOf(t);
      c.cur = t;
      c.lastSegStart = c.busyUntil;
      t.sliceEnd = c.busyUntil + sliceFor(t, c);
      log(now, `CPU${c.id}: ${t.name} ishga tushdi${Number.isFinite(t.sliceEnd - c.busyUntil) ? ` (slice ${r3(t.sliceEnd - c.busyUntil)} ms)` : ""}`);
    };
    const throttle = (name: string) => {
      const g = groups[name];
      g.throttled = true;
      g.nrThrottled++;
      for (const c of cpus) if (c.cur?.spec.cgroup === name) stopRunning(c, "throttle");
      for (const t of tasks) if (t.spec.cgroup === name && (t.state === "ready" || t.state === "running")) t.state = "throttled";
      log(now, `cgroup ${name}: quota tugadi, throttled`);
    };

    let guard = 0;
    for (;;) {
      if (++guard > 1_000_000) fail("sched.run", "juda ko'p hodisa (cheksiz sikl?)");
      // 1) hozirgi vaqtdagi hodisalar
      for (const t of tasks) {
        if (t.state === "new" && t.arrival <= now + 1e-9) {
          if (t.spec.cgroup && groups[t.spec.cgroup].throttled) t.state = "throttled";
          else {
            enqueue(t, "new");
            log(now, `${t.name} keldi`);
            preemptCheck(t);
          }
        }
        if (t.state === "io" && t.wakeAt <= now + 1e-9) {
          t.phase++;
          t.left = t.phases[t.phase];
          if (t.spec.cgroup && groups[t.spec.cgroup].throttled) t.state = "throttled";
          else {
            enqueue(t, "wake");
            log(now, `${t.name} I/O dan qaytdi`);
            preemptCheck(t);
          }
        }
      }
      if (now >= nextPeriod - 1e-9) {
        for (const [name, g] of Object.entries(groups)) {
          if (Math.abs(now / g.period - Math.round(now / g.period)) > 1e-9) continue;
          g.nrPeriods++;
          g.left = g.quota;
          if (g.throttled) {
            g.throttled = false;
            for (const t of tasks) if (t.spec.cgroup === name && t.state === "throttled") {
              enqueue(t, "unthrottle");
              preemptCheck(t);
            }
            log(now, `cgroup ${name}: yangi davr, throttling tugadi`);
          }
        }
        nextPeriod = Math.min(...Object.values(groups).map((g) => (Math.floor(now / g.period + 1e-9) + 1) * g.period));
      }
      if (now >= nextBoost - 1e-9) {
        for (const t of tasks) {
          t.level = 0;
          t.levelUsed = 0;
        }
        for (const c of cpus) if (c.cur) c.cur.sliceEnd = now + sliceFor(c.cur, c);
        log(now, "MLFQ: priority boost, hamma task yuqori navbatga");
        nextBoost += boostEvery;
      }
      if (now >= nextBalance - 1e-9) {
        const loads = cpus.map((c) => runnable(c.id).length);
        const hi = loads.indexOf(Math.max(...loads)), lo = loads.indexOf(Math.min(...loads));
        if (loads[hi] - loads[lo] >= 2) {
          const mv = tasks.find((t) => t.state === "ready" && t.cpu === hi && allowed(t, lo));
          if (mv) {
            mv.cpu = lo;
            mv.migrations++;
            migrations++;
            if (P === "cfs") mv.vruntime = mv.vruntime - cpus[hi].minV + cpus[lo].minV;
            log(now, `load balance: ${mv.name} CPU${hi} -> CPU${lo}`);
            if (!cpus[lo].cur) cpus[lo].resched = true;
          }
        }
        nextBalance += opts.balance!.interval;
      }
      // 2) slice tugashi
      for (const c of cpus) {
        const t = c.cur;
        if (!t || now < c.busyUntil - 1e-9) continue;
        if (t.sliceEnd <= now + 1e-9 && t.left > 1e-9) {
          if (P === "mlfq" && !t.rt && t.levelUsed >= allot[t.level] - 1e-9) {
            t.level = Math.min(levels - 1, t.level + 1);
            t.levelUsed = 0;
          }
          if (P === "eevdf" && !t.rt) t.deadline = t.vruntime + vsliceOf(t);
          // Joriy task ham navbatga qaytgandek tanlov qilinadi: yana o'zi tanlansa, context switch bo'lmaydi.
          t.state = "ready";
          t.seq = seq++;
          const nextTask = pick(c);
          t.state = "running";
          if (nextTask && nextTask !== t) {
            log(now, `CPU${c.id}: ${t.name} slice tugadi`);
            stopRunning(c, "preempt");
          } else {
            t.sliceEnd = now + sliceFor(t, c);
          }
        }
      }
      // 3) bo'sh yoki resched belgilangan CPU'lar uchun tanlov
      for (const c of cpus) {
        if (c.resched && c.cur && now >= c.busyUntil - 1e-9) {
          const cur = c.cur;
          const cand = pick(c);
          if (cand && cand !== cur) stopRunning(c, "preempt");
          else c.resched = false;
        }
        if (!c.cur) dispatch(c);
      }
      for (const c of cpus) if (c.cur) {
        const m = Math.min(...cpus.filter((x) => x.cur && !x.cur.rt && (!perCpu || x === c)).map((x) => x.cur!.vruntime), ...ready(c).filter((t) => !t.rt).map((t) => t.vruntime));
        if (Number.isFinite(m)) c.minV = Math.max(c.minV, m);
      }
      // 4) keyingi hodisa vaqti
      if (tasks.every((t) => t.state === "done") || now >= until) break;
      let next = Infinity;
      for (const t of tasks) {
        if (t.state === "new") next = Math.min(next, t.arrival);
        if (t.state === "io") next = Math.min(next, t.wakeAt);
      }
      for (const c of cpus) {
        const t = c.cur;
        if (!t) continue;
        if (now < c.busyUntil - 1e-9) {
          next = Math.min(next, c.busyUntil);
          continue;
        }
        next = Math.min(next, now + t.left, t.sliceEnd);
        if (P === "mlfq" && !t.rt) next = Math.min(next, now + allot[t.level] - t.levelUsed);
      }
      for (const g of Object.values(groups)) {
        const running = cpus.filter((c) => c.cur && now >= c.busyUntil - 1e-9 && opts.cgroups && Object.entries(groups).find(([, x]) => x === g)?.[0] === c.cur.spec.cgroup).length;
        if (running && !g.throttled) next = Math.min(next, now + g.left / running);
      }
      if (Object.keys(groups).length) next = Math.min(next, nextPeriod);
      if (boostEvery < Infinity) next = Math.min(next, nextBoost);
      if (opts.balance) next = Math.min(next, nextBalance);
      next = Math.min(next, until);
      if (!Number.isFinite(next)) break;
      // Vaqt 1 us (0.001 ms) aniqlikda yuradi: yaxlitlangan qadam har doim oldinga siljiydi, aks holda kasr slice chegarasida sikl qotadi.
      next = r3(next);
      if (next <= now) next = r3(now + 0.001);
      const dt = Math.max(0, next - now);
      // 5) vaqtni surish
      for (const c of cpus) {
        const t = c.cur;
        if (!t) continue;
        const run = Math.max(0, next - Math.max(now, c.busyUntil));
        if (run <= 0) continue;
        t.left -= run;
        t.cpuTime += run;
        t.levelUsed += run;
        if (!t.rt) t.vruntime += (run * 1024) / t.weight;
        if (t.spec.cgroup) groups[t.spec.cgroup].left -= run;
      }
      for (const t of tasks) {
        if (t.state !== "io" && t.state !== "throttled") continue;
        if (t.state === "io") t.ioTime += dt;
        else t.throttledTime += dt;
        const last = waits.findLast((w) => w.task === t.name);
        if (last && last.kind === t.state && Math.abs(last.end - now) < 1e-9) last.end = r3(next);
        else waits.push({ task: t.name, kind: t.state, start: r3(now), end: r3(next) });
      }
      for (const g of Object.values(groups)) if (g.throttled) g.throttledTime += dt;
      now = next;
      // 6) tugagan burst'lar va quota
      for (const c of cpus) {
        const t = c.cur;
        if (!t || now < c.busyUntil - 1e-9) continue;
        if (t.left <= 1e-9) {
          if (t.phase + 1 < t.phases.length) {
            t.phase++;
            const io = t.phases[t.phase];
            stopRunning(c, "block");
            t.state = "io";
            t.wakeAt = now + io;
            log(now, `${t.name} I/O ga ketdi (${io} ms)`);
          } else {
            stopRunning(c, "done");
            t.state = "done";
            t.finish = now;
            log(now, `${t.name} tugadi`);
          }
        }
      }
      for (const [name, g] of Object.entries(groups)) if (!g.throttled && g.left <= 1e-9 && tasks.some((t) => t.spec.cgroup === name && t.state !== "done")) throttle(name);
    }
    for (const c of cpus) if (c.cur && now > c.lastSegStart) timeline.push({ cpu: c.id, start: r3(c.lastSegStart), end: r3(now), task: c.cur.name });
    timeline.sort((a, b) => a.start - b.start || a.cpu - b.cpu);

    const rows = tasks.map((t) => {
      const turnaround = t.finish !== undefined ? r3(t.finish - t.arrival) : undefined;
      return {
        name: t.name,
        arrival: t.arrival,
        start: t.start !== undefined ? r3(t.start) : undefined,
        finish: t.finish !== undefined ? r3(t.finish) : undefined,
        turnaround,
        response: t.start !== undefined ? r3(t.start - t.arrival) : undefined,
        wait: turnaround !== undefined ? r3(turnaround - t.cpuTime - t.ioTime - t.throttledTime) : undefined,
        cpu: r3(t.cpuTime),
        throttled: r3(t.throttledTime),
        voluntary: t.voluntary,
        involuntary: t.involuntary,
        migrations: t.migrations,
      };
    });
    const avg = (field: "turnaround" | "response" | "wait") => {
      const xs = rows.map((r) => r[field]).filter((x): x is number => x !== undefined);
      return xs.length ? r3(xs.reduce((a, b) => a + b, 0) / xs.length) : NaN;
    };
    const end = r3(now);
    function gantt(o: { scale?: number; from?: number; to?: number } = {}) {
      const scale = o.scale ?? 1, from = o.from ?? 0, to = o.to ?? end;
      const cols = Math.ceil((to - from) / scale);
      const w = Math.max(...tasks.map((t) => t.name.length));
      const lines: string[] = [];
      for (const t of tasks) {
        const row = Array(cols).fill(" ");
        for (let i = 0; i < cols; i++) {
          const mid = from + (i + 0.5) * scale;
          if (mid < t.arrival || (t.finish !== undefined && mid >= t.finish)) continue;
          const seg = timeline.find((s) => s.task === t.name && s.start <= mid && mid < s.end);
          const w = waits.find((s) => s.task === t.name && s.start <= mid && mid < s.end);
          row[i] = seg ? (nCpu > 1 ? String(seg.cpu) : "#") : w ? (w.kind === "io" ? "~" : "x") : ".";
        }
        lines.push(`${t.name.padEnd(w)} |${row.join("").trimEnd()}`);
      }
      // # - CPU'da ishlayapti (ko'p yadroda CPU raqami), . - tayyor, navbatda kutyapti, ~ - I/O (uxlayapti), x - throttled.
      lines.push(`${" ".repeat(w)} +${"-".repeat(cols)}`);
      lines.push(`${" ".repeat(w)}  ${String(from).padEnd(Math.max(1, cols - String(to).length))}${to}  ms (1 belgi = ${scale} ms)`);
      const text = lines.join("\n");
      console.log(text);
      return text;
    }
    return {
      policy: typeof policy === "string" ? policy : policy.name,
      end,
      tasks: rows,
      timeline,
      logs,
      migrations,
      cgroups: Object.fromEntries(Object.entries(groups).map(([k, g]) => [k, { nr_periods: g.nrPeriods, nr_throttled: g.nrThrottled, throttled_time: r3(g.throttledTime) }])),
      avg,
      table(cols?: string[]) {
        table(rows, cols ?? ["name", "arrival", "start", "finish", "turnaround", "response", "wait"]);
      },
      gantt,
      /** Har CPU qancha band bo'lgani (0..1). */
      utilization() {
        return cpus.map((c) => r3(timeline.filter((s) => s.cpu === c.id && s.task !== "(switch)").reduce((a, s) => a + s.end - s.start, 0) / (end || 1)));
      },
    };
  }
  const sched = { run: simulate, weight: weightOf, NICE_WEIGHT };

  // ---------------------------------------------------------------- vm: manzil tarjimasi, page table, TLB, almashtirish
  type VmGeom = { levels?: number; pageBits?: number; indexBits?: number };
  const LEVEL_NAMES: Record<number, string[]> = {
    2: ["PD", "PT"],
    3: ["PGD", "PMD", "PTE"],
    4: ["PGD", "PUD", "PMD", "PTE"],
    5: ["PGD", "P4D", "PUD", "PMD", "PTE"],
  };
  const geom = (g: VmGeom = {}) => {
    const levels = g.levels ?? 4, pageBits = g.pageBits ?? 12, indexBits = g.indexBits ?? 9;
    if (levels < 1 || levels > 5) fail("vm", "levels 1..5");
    return { levels, pageBits, indexBits, vaBits: levels * indexBits + pageBits, names: LEVEL_NAMES[levels] ?? Array.from({ length: levels }, (_, i) => `L${levels - i}`) };
  };
  const toAddr = (a: number | bigint | string) => {
    const n = typeof a === "string" ? Number(a.startsWith("0x") ? BigInt(a) : BigInt(`0x${a}`)) : Number(a);
    if (!Number.isSafeInteger(n) || n < 0) fail("vm", `manzil noto'g'ri: ${String(a)}`);
    return n;
  };
  const bitsOf = (a: number, shift: number, bits: number) => Math.floor(a / 2 ** shift) % 2 ** bits;
  const hexAddr = (a: number, width = 0) => "0x" + a.toString(16).padStart(width, "0");

  /** Virtual manzilni page table indekslari va offset'ga bo'ladi (x86-64: 9+9+9+9+12 bit). Kernel manzillari uchun BigInt yoki hex satr. */
  function split(addr: number | bigint | string, g: VmGeom = {}) {
    const G = geom(g);
    const B = BigInt;
    const a = typeof addr === "string" ? B(addr.startsWith("0x") ? addr : `0x${addr}`) : B(addr);
    if (a < B(0) || a >= B(2) ** B(64)) fail("vm.split", "manzil 64 bitga sig'ishi kerak");
    const field = (shift: number, bits: number) => Number((a >> B(shift)) & ((B(1) << B(bits)) - B(1)));
    const indices: Record<string, number> = {};
    for (let i = 0; i < G.levels; i++) indices[G.names[i]] = field(G.pageBits + (G.levels - 1 - i) * G.indexBits, G.indexBits);
    // Canonical manzil: vaBits-1 dan yuqoridagi hamma bitlar bir xil (hammasi 0 - user space, hammasi 1 - kernel space).
    const top = a >> B(G.vaBits - 1);
    const canonical = top === B(0) || top === (B(1) << B(64 - G.vaBits + 1)) - B(1);
    return {
      addr: "0x" + a.toString(16),
      ...indices,
      offset: field(0, G.pageBits),
      vpn: field(G.pageBits, G.vaBits - G.pageBits),
      canonical,
      half: top === B(0) ? "user" : canonical ? "kernel" : "non-canonical",
    };
  }

  type PTE = { present: boolean; write: boolean; user: boolean; pfn: number; accessed: boolean; dirty: boolean; nx: boolean };
  /** Ko'p darajali page table modeli. Har jadval 2^indexBits yozuvli (x86-64 da 512 x 8 bayt = 4 KiB). */
  class PageTable {
    G: ReturnType<typeof geom>;
    root: Map<number, unknown> = new Map();
    tables = 1;
    walks = 0;
    constructor(g: VmGeom = {}) {
      this.G = geom(g);
    }
    private idx(a: number) {
      return Array.from({ length: this.G.levels }, (_, i) => bitsOf(a, this.G.pageBits + (this.G.levels - 1 - i) * this.G.indexBits, this.G.indexBits));
    }
    /** vaddr joylashgan sahifani pfn fizik ramkaga bog'laydi. */
    map(vaddr: number | string, pfn: number, flags: { write?: boolean; user?: boolean; nx?: boolean } = {}) {
      const ix = this.idx(toAddr(vaddr));
      let t = this.root;
      for (let i = 0; i < ix.length - 1; i++) {
        if (!t.has(ix[i])) {
          t.set(ix[i], new Map());
          this.tables++;
        }
        t = t.get(ix[i]) as Map<number, unknown>;
      }
      const e: PTE = { present: true, write: flags.write ?? true, user: flags.user ?? true, nx: flags.nx ?? false, pfn, accessed: false, dirty: false };
      t.set(ix[ix.length - 1], e);
      return this;
    }
    unmap(vaddr: number | string) {
      const e = this.entry(vaddr);
      if (e) e.present = false;
      return this;
    }
    entry(vaddr: number | string): PTE | undefined {
      let t: unknown = this.root;
      for (const i of this.idx(toAddr(vaddr))) {
        if (!(t instanceof Map) || !t.has(i)) return undefined;
        t = t.get(i);
      }
      return t as PTE;
    }
    /** Manzilni tarjima qiladi: har darajadagi qadam, natija yoki page fault sababi. */
    translate(vaddr: number | string, access: { write?: boolean; user?: boolean; exec?: boolean } = {}) {
      const a = toAddr(vaddr);
      const ix = this.idx(a);
      const steps: { level: string; index: number; found: boolean }[] = [];
      let t: unknown = this.root;
      this.walks++;
      for (let i = 0; i < ix.length; i++) {
        const found = t instanceof Map && t.has(ix[i]);
        steps.push({ level: this.G.names[i], index: ix[i], found });
        if (!found) return { ok: false, fault: "not-present" as const, steps, memoryAccesses: i + 1 };
        t = (t as Map<number, unknown>).get(ix[i]);
      }
      const e = t as PTE;
      if (!e.present) return { ok: false, fault: "not-present" as const, steps, memoryAccesses: ix.length };
      if ((access.write && !e.write) || (access.user !== false && !e.user) || (access.exec && e.nx))
        return { ok: false, fault: "protection" as const, steps, memoryAccesses: ix.length };
      e.accessed = true;
      if (access.write) e.dirty = true;
      const off = a % 2 ** this.G.pageBits;
      const paddr = e.pfn * 2 ** this.G.pageBits + off;
      return { ok: true, paddr, paddrHex: hexAddr(paddr), pfn: e.pfn, steps, memoryAccesses: ix.length };
    }
    /** Jadvallar egallagan xotira (bayt): har jadval 2^indexBits yozuv x 8 bayt. */
    get bytes() {
      return this.tables * 2 ** this.G.indexBits * 8;
    }
  }

  /** TLB: oxirgi tarjimalar keshi. entries - yozuvlar soni, ways - assotsiativlik (default to'liq), LRU almashtirish. */
  class TLB {
    entries: number;
    ways: number;
    private sets: { key: string; pfn: number; used: number }[][];
    private clock = 0;
    hits = 0;
    misses = 0;
    flushes = 0;
    constructor(o: { entries?: number; ways?: number } = {}) {
      this.entries = o.entries ?? 64;
      this.ways = o.ways ?? this.entries;
      if (this.entries % this.ways) fail("vm.TLB", "entries ways ga bo'linishi kerak");
      this.sets = Array.from({ length: this.entries / this.ways }, () => []);
    }
    private set(vpn: number) {
      return this.sets[vpn % this.sets.length];
    }
    /** vpn (va ixtiyoriy ASID/PCID) bo'yicha qidiradi; hit bo'lsa pfn, aks holda undefined. */
    lookup(vpn: number, asid = 0): number | undefined {
      const e = this.set(vpn).find((x) => x.key === `${asid}:${vpn}`);
      this.clock++;
      if (e) {
        e.used = this.clock;
        this.hits++;
        return e.pfn;
      }
      this.misses++;
      return undefined;
    }
    insert(vpn: number, pfn: number, asid = 0) {
      const s = this.set(vpn);
      const key = `${asid}:${vpn}`;
      const old = s.find((x) => x.key === key);
      if (old) {
        old.pfn = pfn;
        return;
      }
      if (s.length >= this.ways) s.splice(s.indexOf(s.reduce((a, b) => (b.used < a.used ? b : a))), 1);
      s.push({ key, pfn, used: ++this.clock });
    }
    /** Hammasini (yoki bitta ASID'ni) tozalaydi: context switch, munmap, mprotect. */
    flush(asid?: number) {
      this.flushes++;
      for (const s of this.sets) for (let i = s.length - 1; i >= 0; i--) if (asid === undefined || s[i].key.startsWith(`${asid}:`)) s.splice(i, 1);
    }
    get hitRate() {
      return this.hits + this.misses ? r3(this.hits / (this.hits + this.misses)) : 0;
    }
  }

  type ReplaceAlgo = "fifo" | "lru" | "clock" | "opt" | "random" | { name: string; victim: (frames: number[], ctx: { refs: number[]; i: number; history: number[] }) => number };
  /** Page replacement: refs - sahifalar ketma-ketligi, frames - fizik ramkalar soni. */
  function replace(o: { frames: number; refs: number[] | string; policy: ReplaceAlgo; seed?: number }) {
    const refs = typeof o.refs === "string" ? o.refs.trim().split(/[\s,]+/).map(Number) : o.refs;
    if (!(o.frames > 0)) fail("vm.replace", "frames musbat bo'lishi kerak");
    const rnd = prng(o.seed ?? 1);
    const frames: number[] = [];
    const loaded = new Map<number, number>(); // page -> yuklangan vaqt (FIFO)
    const used = new Map<number, number>(); // page -> oxirgi murojaat (LRU)
    const refbit = new Map<number, boolean>();
    let hand = 0;
    let faults = 0;
    const rows: { i: number; ref: number; hit: boolean; victim?: number; frames: string }[] = [];
    refs.forEach((p, i) => {
      const hit = frames.includes(p);
      let victim: number | undefined;
      if (hit) refbit.set(p, true);
      else {
        faults++;
        if (frames.length < o.frames) frames.push(p);
        else {
          let vi: number;
          const pol = o.policy;
          if (pol === "fifo") vi = frames.indexOf(frames.reduce((a, b) => (loaded.get(b)! < loaded.get(a)! ? b : a)));
          else if (pol === "lru") vi = frames.indexOf(frames.reduce((a, b) => (used.get(b)! < used.get(a)! ? b : a)));
          else if (pol === "opt") {
            const nextUse = (q: number) => {
              const k = refs.indexOf(q, i + 1);
              return k < 0 ? Infinity : k;
            };
            vi = frames.indexOf(frames.reduce((a, b) => (nextUse(b) > nextUse(a) ? b : a)));
          } else if (pol === "random") vi = Math.floor(rnd() * frames.length);
          else if (pol === "clock") {
            for (;;) {
              const q = frames[hand];
              if (refbit.get(q)) {
                refbit.set(q, false);
                hand = (hand + 1) % frames.length;
              } else break;
            }
            vi = hand;
            hand = (hand + 1) % frames.length;
          } else {
            const v = pol.victim([...frames], { refs, i, history: refs.slice(0, i) });
            vi = frames.indexOf(v);
            if (vi < 0) fail("vm.replace", `victim() ramkadagi sahifani qaytarishi kerak (qaytdi: ${v})`);
          }
          victim = frames[vi];
          frames[vi] = p;
          loaded.delete(victim);
          used.delete(victim);
          refbit.delete(victim);
        }
        loaded.set(p, i);
        // Yangi yuklangan sahifaga murojaat bo'ldi: Clock (second chance) modelida use bit 1 bo'ladi.
        refbit.set(p, true);
      }
      used.set(p, i);
      rows.push({ i, ref: p, hit, victim, frames: frames.join(" ") });
    });
    return {
      policy: typeof o.policy === "string" ? o.policy : o.policy.name,
      faults,
      hits: refs.length - faults,
      hitRate: refs.length ? r3((refs.length - faults) / refs.length) : 0,
      rows,
      table() {
        table(rows.map((r) => ({ ref: r.ref, natija: r.hit ? "hit" : "FAULT", chiqarildi: r.victim ?? "", ramkalar: r.frames })));
      },
    };
  }
  const vm = { split, PageTable, TLB, replace, hexAddr };

  // ---------------------------------------------------------------- mem: buddy, slab, malloc
  /** Buddy allocator: 2^order sahifalik bloklar; bo'shatilganda "do'st" blok bo'sh bo'lsa birlashadi (/proc/buddyinfo). */
  class Buddy {
    maxOrder: number;
    pages: number;
    free: Set<number>[];
    private used = new Map<number, number>(); // boshlang'ich sahifa -> order
    log: string[] = [];
    constructor(o: { pages: number; maxOrder?: number }) {
      this.maxOrder = o.maxOrder ?? 10;
      if (!Number.isInteger(o.pages) || o.pages <= 0) fail("mem.Buddy", "pages musbat butun son");
      this.pages = o.pages;
      this.free = Array.from({ length: this.maxOrder + 1 }, () => new Set<number>());
      // Xotirani eng katta mos bloklarga bo'lamiz.
      let p = 0;
      while (p < o.pages) {
        let k = this.maxOrder;
        while (k > 0 && (p % 2 ** k !== 0 || p + 2 ** k > o.pages)) k--;
        this.free[k].add(p);
        p += 2 ** k;
      }
    }
    /** 2^order sahifa ajratadi; boshlang'ich sahifa raqamini yoki null (bo'sh blok yo'q) qaytaradi. */
    alloc(order: number): number | null {
      if (order < 0 || order > this.maxOrder) fail("mem.Buddy", `order 0..${this.maxOrder}`);
      let k = order;
      while (k <= this.maxOrder && this.free[k].size === 0) k++;
      if (k > this.maxOrder) {
        this.log.push(`alloc(order ${order}): bo'sh blok yo'q`);
        return null;
      }
      const block = Math.min(...this.free[k]);
      this.free[k].delete(block);
      while (k > order) {
        k--;
        this.free[k].add(block + 2 ** k);
        this.log.push(`order ${k + 1} blok ${block} ikkiga bo'lindi: ${block} va ${block + 2 ** k}`);
      }
      this.used.set(block, order);
      this.log.push(`alloc(order ${order}) -> ${block}`);
      return block;
    }
    /** Blokni qaytaradi (`free` - bo'sh ro'yxatlar maydoni nomi). */
    release(block: number) {
      const order = this.used.get(block);
      if (order === undefined) fail("mem.Buddy", `${block} ajratilmagan blok`);
      this.used.delete(block);
      let b = block, k = order!;
      while (k < this.maxOrder) {
        const buddy = b ^ (2 ** k);
        if (!this.free[k].has(buddy)) break;
        this.free[k].delete(buddy);
        this.log.push(`${b} va do'sti ${buddy} birlashdi (order ${k + 1})`);
        b = Math.min(b, buddy);
        k++;
      }
      this.free[k].add(b);
    }
    /** /proc/buddyinfo ko'rinishi: har order bo'yicha bo'sh bloklar soni. */
    info() {
      return this.free.map((s) => s.size);
    }
    get freePages() {
      return this.free.reduce((n, s, k) => n + s.size * 2 ** k, 0);
    }
  }

  /** Slab cache: bir xil o'lchamli obyektlar uchun sahifalarni oldindan bo'lib qo'yadi (/proc/slabinfo). */
  class Slab {
    name: string;
    objSize: number;
    perSlab: number;
    slabs: { free: number[]; used: number }[] = [];
    constructor(o: { name: string; objSize: number; pageSize?: number; pagesPerSlab?: number }) {
      this.name = o.name;
      this.objSize = o.objSize;
      this.perSlab = Math.floor(((o.pageSize ?? 4096) * (o.pagesPerSlab ?? 1)) / o.objSize);
      if (this.perSlab < 1) fail("mem.Slab", "obyekt slab'ga sig'maydi");
    }
    alloc() {
      let i = this.slabs.findIndex((s) => s.free.length > 0);
      if (i < 0) {
        this.slabs.push({ free: Array.from({ length: this.perSlab }, (_, k) => this.perSlab - 1 - k), used: 0 });
        i = this.slabs.length - 1;
      }
      const s = this.slabs[i];
      s.used++;
      return { slab: i, slot: s.free.pop()! };
    }
    release(obj: { slab: number; slot: number }) {
      const s = this.slabs[obj.slab];
      if (!s || s.free.includes(obj.slot)) fail("mem.Slab", "double free yoki noto'g'ri obyekt");
      s.free.push(obj.slot);
      s.used--;
    }
    /** slabinfo ustunlari: active_objs, num_objs, objsize, objperslab, num_slabs. */
    info() {
      const active = this.slabs.reduce((n, s) => n + s.used, 0);
      return { name: this.name, active_objs: active, num_objs: this.slabs.length * this.perSlab, objsize: this.objSize, objperslab: this.perSlab, num_slabs: this.slabs.length };
    }
  }

  type Chunk = { addr: number; size: number; free: boolean };
  /**
   * malloc modeli: bitta uzluksiz heap (brk bilan o'sadi), bo'sh bloklar ro'yxati, first/best/next fit,
   * qo'shni bo'sh bloklarni birlashtirish; mmapThreshold dan katta so'rov alohida mmap bo'ladi.
   */
  class Heap {
    fit: "first" | "best" | "next";
    align: number;
    header: number;
    brkStep: number;
    mmapThreshold: number;
    chunks: Chunk[] = [];
    mmaps = new Map<number, number>();
    top = 0;
    private nextAt = 0;
    private nextMmap = 0x7f0000000000;
    calls = { brk: 0, mmap: 0, munmap: 0 };
    constructor(o: { fit?: "first" | "best" | "next"; align?: number; header?: number; brkStep?: number; mmapThreshold?: number } = {}) {
      this.fit = o.fit ?? "first";
      this.align = o.align ?? 16;
      this.header = o.header ?? 16;
      this.brkStep = o.brkStep ?? 132 * 1024;
      this.mmapThreshold = o.mmapThreshold ?? 128 * 1024;
    }
    private round(n: number) {
      return Math.ceil(n / this.align) * this.align;
    }
    malloc(size: number): number {
      if (!(size > 0)) fail("mem.Heap", "size musbat");
      const need = this.round(size + this.header);
      if (size >= this.mmapThreshold) {
        const addr = this.nextMmap;
        const len = Math.ceil(need / 4096) * 4096;
        this.nextMmap += len;
        this.mmaps.set(addr + this.header, len);
        this.calls.mmap++;
        return addr + this.header;
      }
      const frees = this.chunks.map((c, i) => [c, i] as const).filter(([c]) => c.free && c.size >= need);
      let pick: readonly [Chunk, number] | undefined;
      if (this.fit === "best") pick = frees.reduce<readonly [Chunk, number] | undefined>((a, b) => (!a || b[0].size < a[0].size ? b : a), undefined);
      else if (this.fit === "next") pick = frees.find(([, i]) => i >= this.nextAt) ?? frees[0];
      else pick = frees[0];
      if (!pick) {
        // Heap oxirini kengaytiramiz (brk/sbrk).
        const last = this.chunks[this.chunks.length - 1];
        const grow = Math.max(need, this.brkStep);
        this.calls.brk++;
        if (last && last.free) last.size += grow;
        else this.chunks.push({ addr: this.top, size: grow, free: true });
        this.top += grow;
        return this.malloc(size);
      }
      const [c, i] = pick;
      if (c.size - need >= this.header + this.align) {
        this.chunks.splice(i + 1, 0, { addr: c.addr + need, size: c.size - need, free: true });
        c.size = need;
      }
      c.free = false;
      this.nextAt = i + 1;
      return c.addr + this.header;
    }
    free(ptr: number) {
      if (this.mmaps.has(ptr)) {
        this.mmaps.delete(ptr);
        this.calls.munmap++;
        return;
      }
      const i = this.chunks.findIndex((c) => c.addr + this.header === ptr);
      if (i < 0 || this.chunks[i].free) fail("mem.Heap", `free(${ptr}): noto'g'ri pointer yoki double free`);
      this.chunks[i].free = true;
      // Qo'shnilar bilan birlashtirish (coalescing).
      if (this.chunks[i + 1]?.free) {
        this.chunks[i].size += this.chunks[i + 1].size;
        this.chunks.splice(i + 1, 1);
      }
      if (i > 0 && this.chunks[i - 1].free) {
        this.chunks[i - 1].size += this.chunks[i].size;
        this.chunks.splice(i, 1);
      }
    }
    /** Statistika: ishlatilgan, bo'sh, eng katta bo'sh blok va tashqi fragmentatsiya (1 - eng katta / jami bo'sh). */
    stats() {
      const used = this.chunks.filter((c) => !c.free).reduce((n, c) => n + c.size, 0);
      const free = this.chunks.filter((c) => c.free);
      const freeBytes = free.reduce((n, c) => n + c.size, 0);
      const largest = free.reduce((m, c) => Math.max(m, c.size), 0);
      return { heap: this.top, used, free: freeBytes, freeChunks: free.length, largestFree: largest, fragmentation: freeBytes ? r3(1 - largest / freeBytes) : 0, mmapped: [...this.mmaps.values()].reduce((a, b) => a + b, 0) };
    }
    /** Heap xaritasi: har blok [manzil, o'lcham, holat]. */
    dump() {
      table(this.chunks.map((c) => ({ addr: c.addr, size: c.size, holat: c.free ? "bo'sh" : "band" })));
    }
  }
  const mem = { Buddy, Slab, Heap };

  // ---------------------------------------------------------------- mm: butun xotira tizimi modeli
  // O'lchov birligi - sahifa (4 KiB). RAM ramkalari, swap slotlari, page cache, anon sahifalar, COW, LRU bo'yicha reclaim,
  // overcommit (0/1/2), OOM killer va memory cgroup (memory.max, memory.high). Bu o'quv modeli: real kernel'dagi
  // active/inactive ro'yxatlar, watermark'lar, kswapd va zone'lar soddalashtirilgan.
  type MmPage = { id: number; kind: "anon" | "file"; file?: string; index?: number; dirty: boolean; inRam: boolean; swapped: boolean; mappers: Set<MmProc>; lastUse: number; cgroup?: MmCgroup };
  type MmRegion = { id: number; name: string; kind: "anon" | "file"; file?: string; offset: number; pages: number; shared: boolean; write: boolean; map: Map<number, MmPage>; committed: number };
  type MmCgroup = { name: string; max: number; high: number; current: number; events: { high: number; max: number; oom: number; oom_kill: number } };
  class MmProc {
    regions: MmRegion[] = [];
    minflt = 0;
    majflt = 0;
    alive = true;
    constructor(public sys: MmSystem, public pid: number, public name: string, public oomScoreAdj: number, public cgroup?: MmCgroup) {}
    /** Anonymous yoki fayl mapping yaratadi (mmap). Xotira hali ajratilmaydi: sahifa birinchi murojaatda keladi. */
    mmap(pages: number, o: { file?: string; offset?: number; shared?: boolean; write?: boolean; name?: string } = {}) {
      return this.sys.mmapFor(this, pages, o);
    }
    munmap(r: MmRegion) {
      this.sys.unmapRegion(this, r);
    }
    /** Mapping ichidagi sahifalarga murojaat: [from, from+count). Har sahifa uchun page fault bo'lishi mumkin. */
    touch(r: MmRegion, from = 0, count = r.pages - from, o: { write?: boolean } = {}) {
      return this.sys.touchFor(this, r, from, count, o.write ?? false);
    }
    fork(name?: string) {
      return this.sys.forkProc(this, name);
    }
    exit() {
      this.sys.exitProc(this);
    }
    /** /proc/<pid>/status dagi xotira maydonlari (kB) va fault'lar. */
    status() {
      return this.sys.statusOf(this);
    }
  }
  class MmSystem {
    ram: number;
    swap: number;
    overcommit: 0 | 1 | 2;
    ratio: number;
    swappiness: number;
    pageKb: number;
    frames = 0;
    swapUsed = 0;
    clock = 0;
    nextPid = 100;
    nextId = 1;
    procs: MmProc[] = [];
    cache = new Map<string, Map<number, MmPage>>();
    files = new Map<string, number>();
    cgroups = new Map<string, MmCgroup>();
    stats = { pgfault: 0, pgmajfault: 0, pswpin: 0, pswpout: 0, pgsteal_file: 0, pgsteal_anon: 0, writeback: 0, oom_kill: 0 };
    logs: string[] = [];
    trace: boolean;
    constructor(o: { ram: number; swap?: number; overcommit?: 0 | 1 | 2; overcommitRatio?: number; swappiness?: number; pageKb?: number; trace?: boolean }) {
      this.ram = o.ram;
      this.swap = o.swap ?? 0;
      this.overcommit = o.overcommit ?? 0;
      this.ratio = o.overcommitRatio ?? 50;
      this.swappiness = o.swappiness ?? 60;
      this.pageKb = o.pageKb ?? 4;
      this.trace = o.trace ?? false;
    }
    private log(msg: string) {
      this.logs.push(msg);
      if (this.trace) console.log(msg);
    }
    /** Diskdagi fayl (o'lchami sahifalarda). */
    file(name: string, pages: number) {
      this.files.set(name, pages);
      if (!this.cache.has(name)) this.cache.set(name, new Map());
      return this;
    }
    /** Memory cgroup: max - qattiq chegara (oshsa reclaim, bo'lmasa OOM), high - yumshoq (oshsa reclaim, OOM yo'q). Sahifalarda. */
    cgroup(name: string, o: { max?: number; high?: number } = {}) {
      const g: MmCgroup = { name, max: o.max ?? Infinity, high: o.high ?? Infinity, current: 0, events: { high: 0, max: 0, oom: 0, oom_kill: 0 } };
      this.cgroups.set(name, g);
      return g;
    }
    spawn(name: string, o: { oomScoreAdj?: number; cgroup?: string } = {}) {
      const g = o.cgroup ? this.cgroups.get(o.cgroup) ?? fail("mm", `cgroup ${o.cgroup} yo'q`) : undefined;
      const p = new MmProc(this, this.nextPid++, name, o.oomScoreAdj ?? 0, g);
      this.procs.push(p);
      return p;
    }
    get committed() {
      return this.procs.filter((p) => p.alive).reduce((n, p) => n + p.regions.reduce((m, r) => m + r.committed, 0), 0);
    }
    get commitLimit() {
      return this.swap + Math.floor((this.ram * this.ratio) / 100);
    }
    mmapFor(p: MmProc, pages: number, o: { file?: string; offset?: number; shared?: boolean; write?: boolean; name?: string }) {
      if (!p.alive) fail("mm", `${p.name} tirik emas`);
      const write = o.write ?? true;
      const shared = o.shared ?? false;
      // Commit charge: faqat private yoziladigan mapping (anon yoki fayl) - ular swap yoki RAM'da joy talab qiladi.
      const charge = !shared && write ? pages : 0;
      if (o.file && !this.files.has(o.file)) fail("mm", `fayl ${o.file} yo'q (sys.file bilan yarating)`);
      if (charge) {
        if (this.overcommit === 2 && this.committed + charge > this.commitLimit) {
          this.log(`mmap(${pages} sahifa) ${p.name}: ENOMEM (Committed_AS ${this.committed} + ${charge} > CommitLimit ${this.commitLimit})`);
          return null;
        }
        if (this.overcommit === 0 && charge > this.ram + this.swap) {
          this.log(`mmap(${pages} sahifa) ${p.name}: ENOMEM (bitta so'rov RAM + swap dan katta)`);
          return null;
        }
      }
      const r: MmRegion = { id: this.nextId++, name: o.name ?? (o.file ?? "[anon]"), kind: o.file ? "file" : "anon", file: o.file, offset: o.offset ?? 0, pages, shared, write, map: new Map(), committed: charge };
      p.regions.push(r);
      return r;
    }
    private charge(g: MmCgroup | undefined, n: number) {
      if (!g) return;
      g.current += n;
    }
    /** Bitta bo'sh ramka topadi: kerak bo'lsa reclaim, bo'lmasa OOM killer. false - jarayonning o'zi o'ldirildi. */
    private getFrame(p: MmProc): boolean {
      const g = p.cgroup;
      if (g && g.current + 1 > g.max) {
        g.events.max++;
        if (!this.reclaim(1, g)) {
          g.events.oom++;
          this.oomKill(g);
          if (!p.alive) return false;
        }
      }
      if (this.frames >= this.ram && !this.reclaim(1)) {
        this.oomKill();
        if (!p.alive) return false;
        if (this.frames >= this.ram && !this.reclaim(1)) return false;
      }
      this.frames++;
      this.charge(g, 1);
      if (g && g.current > g.high) {
        g.events.high++;
        this.reclaim(g.current - g.high, g);
      }
      return true;
    }
    private freeFrame(pg: MmPage) {
      if (!pg.inRam) return;
      pg.inRam = false;
      this.frames--;
      if (pg.cgroup) pg.cgroup.current--;
    }
    /** LRU bo'yicha n ta sahifani bo'shatadi (g berilsa - faqat shu cgroup sahifalari). */
    reclaim(n: number, g?: MmCgroup): boolean {
      let got = 0;
      while (got < n) {
        const cands: MmPage[] = [];
        for (const m of this.cache.values()) for (const pg of m.values()) if (pg.inRam && (!g || pg.cgroup === g)) cands.push(pg);
        if (this.swappiness > 0 && this.swapUsed < this.swap)
          for (const p of this.procs) for (const r of p.regions) for (const pg of r.map.values()) if (pg.kind === "anon" && pg.inRam && (!g || pg.cgroup === g) && !cands.includes(pg)) cands.push(pg);
        if (!cands.length) return false;
        const v = cands.reduce((a, b) => (b.lastUse < a.lastUse ? b : a));
        if (v.kind === "file") {
          if (v.dirty) {
            this.stats.writeback++;
            v.dirty = false;
          }
          this.freeFrame(v);
          this.stats.pgsteal_file++;
          // Fayl sahifasi cache'dan chiqadi; uni map qilganlar keyingi murojaatda major fault oladi.
          this.cache.get(v.file!)!.delete(v.index!);
          for (const p of this.procs) for (const r of p.regions) for (const [k, pg] of r.map) if (pg === v) r.map.delete(k);
        } else {
          this.freeFrame(v);
          v.swapped = true;
          this.swapUsed++;
          this.stats.pswpout++;
          this.stats.pgsteal_anon++;
        }
        got++;
      }
      return true;
    }
    /** OOM killer: eng katta "badness" (rss + swap + oom_score_adj ulushi) jarayonni o'ldiradi. */
    oomKill(g?: MmCgroup) {
      const total = this.ram + this.swap;
      const cands = this.procs.filter((p) => p.alive && p.oomScoreAdj > -1000 && (!g || p.cgroup === g));
      if (!cands.length) fail("mm", "OOM: o'ldiradigan jarayon yo'q (kernel panic)");
      const score = (p: MmProc) => {
        const s = this.statusOf(p);
        return s.rssPages + s.swapPages + (p.oomScoreAdj * total) / 1000;
      };
      const v = cands.reduce((a, b) => (score(b) > score(a) ? b : a));
      const s = this.statusOf(v);
      this.log(`${g ? `Memory cgroup out of memory (${g.name})` : "Out of memory"}: Killed process ${v.pid} (${v.name}) anon-rss:${s.RssAnon}kB, file-rss:${s.RssFile}kB, oom_score_adj:${v.oomScoreAdj}`);
      this.stats.oom_kill++;
      if (g) g.events.oom_kill++;
      this.exitProc(v);
    }
    touchFor(p: MmProc, r: MmRegion, from: number, count: number, write: boolean) {
      let minor = 0, major = 0;
      if (write && !r.write) fail("mm", `${r.name}: faqat o'qish uchun mapping'ga yozish (SIGSEGV)`);
      for (let i = from; i < from + count && p.alive; i++) {
        if (i < 0 || i >= r.pages) fail("mm", `${r.name}: ${i}-sahifa mapping'dan tashqarida (SIGSEGV)`);
        this.clock++;
        let pg = r.map.get(i);
        if (pg && pg.inRam) {
          if (write && pg.mappers.size > 1 && !r.shared && pg.kind === "anon") {
            // Copy-on-write: sahifa boshqa jarayon bilan umumiy - nusxa olinadi.
            if (!this.getFrame(p)) break;
            pg.mappers.delete(p);
            const cp: MmPage = { id: this.nextId++, kind: "anon", dirty: true, inRam: true, swapped: false, mappers: new Set([p]), lastUse: this.clock, cgroup: p.cgroup };
            r.map.set(i, cp);
            p.minflt++;
            this.stats.pgfault++;
            minor++;
            continue;
          }
          if (write && !r.shared && pg.kind === "file") {
            // MAP_PRIVATE: o'qish uchun ulangan page cache sahifasiga yozish - shaxsiy anon nusxa (fayl o'zgarmaydi).
            if (!this.getFrame(p)) break;
            pg.mappers.delete(p);
            r.map.set(i, { id: this.nextId++, kind: "anon", dirty: true, inRam: true, swapped: false, mappers: new Set([p]), lastUse: this.clock, cgroup: p.cgroup });
            p.minflt++;
            this.stats.pgfault++;
            minor++;
            continue;
          }
          pg.lastUse = this.clock;
          if (write) pg.dirty = true;
          continue;
        }
        if (pg && pg.swapped) {
          if (!this.getFrame(p)) break;
          pg.swapped = false;
          pg.inRam = true;
          pg.cgroup = p.cgroup;
          this.swapUsed--;
          this.stats.pswpin++;
          pg.lastUse = this.clock;
          p.majflt++;
          this.stats.pgfault++;
          this.stats.pgmajfault++;
          major++;
          if (write && pg.mappers.size > 1 && !r.shared && pg.kind === "anon") {
            // Swap'dan qaytgan umumiy sahifaga yozish: shu fault ichida copy-on-write nusxa olinadi.
            if (!this.getFrame(p)) break;
            pg.mappers.delete(p);
            r.map.set(i, { id: this.nextId++, kind: "anon", dirty: true, inRam: true, swapped: false, mappers: new Set([p]), lastUse: this.clock, cgroup: p.cgroup });
          } else if (write) pg.dirty = true;
          continue;
        }
        // PTE yo'q: demand paging.
        if (r.kind === "anon" || (write && !r.shared)) {
          if (r.kind === "file") {
            // Private fayl mapping'ga yozish: avval fayl sahifasi o'qiladi, keyin anon nusxa (COW).
            const res = this.cachePage(p, r.file!, r.offset + i);
            if (!res) break;
            if (res === "major") major++;
            else minor++;
          }
          if (!this.getFrame(p)) break;
          pg = { id: this.nextId++, kind: "anon", dirty: write, inRam: true, swapped: false, mappers: new Set([p]), lastUse: this.clock, cgroup: p.cgroup };
          r.map.set(i, pg);
          // Private fayl mapping'da fault cachePage ichida bir marta sanalgan.
          if (r.kind === "anon") {
            p.minflt++;
            this.stats.pgfault++;
            minor++;
          }
          continue;
        }
        const res = this.cachePage(p, r.file!, r.offset + i);
        if (!res) break;
        pg = this.cache.get(r.file!)!.get(r.offset + i)!;
        pg.mappers.add(p);
        if (write) pg.dirty = true;
        r.map.set(i, pg);
        if (res === "major") major++;
        else minor++;
      }
      return { minor, major };
    }
    /** Fayl sahifasini page cache'ga keltiradi: bor bo'lsa minor fault, diskdan o'qilsa major. */
    private cachePage(p: MmProc, file: string, index: number): "minor" | "major" | null {
      const size = this.files.get(file) ?? 0;
      if (index >= size) fail("mm", `${file}: ${index}-sahifa fayl oxiridan keyin (SIGBUS)`);
      const m = this.cache.get(file)!;
      const pg = m.get(index);
      if (pg && pg.inRam) {
        pg.lastUse = this.clock;
        p.minflt++;
        this.stats.pgfault++;
        return "minor";
      }
      if (!this.getFrame(p)) return null;
      m.set(index, { id: this.nextId++, kind: "file", file, index, dirty: false, inRam: true, swapped: false, mappers: new Set(), lastUse: this.clock, cgroup: p.cgroup });
      p.majflt++;
      this.stats.pgfault++;
      this.stats.pgmajfault++;
      return "major";
    }
    /** read(2): fayl sahifalari page cache'ga o'qiladi (jarayon xotirasiga map qilinmaydi). */
    read(p: MmProc, file: string, from = 0, count = (this.files.get(file) ?? 0) - from) {
      let fromDisk = 0;
      for (let i = from; i < from + count; i++) {
        this.clock++;
        const m = this.cache.get(file) ?? fail("mm", `fayl ${file} yo'q`);
        const pg = m.get(i);
        if (pg?.inRam) pg.lastUse = this.clock;
        else {
          if (!this.getFrame(p)) break;
          m.set(i, { id: this.nextId++, kind: "file", file, index: i, dirty: false, inRam: true, swapped: false, mappers: new Set(), lastUse: this.clock, cgroup: p.cgroup });
          fromDisk++;
        }
      }
      return { fromDisk, fromCache: count - fromDisk };
    }
    /** write(2): sahifalar page cache'da "dirty" bo'ladi; diskka fsync yoki writeback yozadi. */
    write(p: MmProc, file: string, from: number, count: number) {
      const size = this.files.get(file) ?? fail("mm", `fayl ${file} yo'q`);
      if (from + count > size) this.files.set(file, from + count);
      for (let i = from; i < from + count; i++) {
        this.clock++;
        const m = this.cache.get(file)!;
        let pg = m.get(i);
        if (!pg || !pg.inRam) {
          if (!this.getFrame(p)) break;
          pg = { id: this.nextId++, kind: "file", file, index: i, dirty: false, inRam: true, swapped: false, mappers: new Set(), lastUse: this.clock, cgroup: p.cgroup };
          m.set(i, pg);
        }
        pg.dirty = true;
        pg.lastUse = this.clock;
      }
    }
    /** fsync(file) yoki sync(): dirty sahifalar diskka yoziladi. Yozilgan sahifalar sonini qaytaradi. */
    sync(file?: string) {
      let n = 0;
      for (const [name, m] of this.cache) if (!file || name === file) for (const pg of m.values()) if (pg.dirty && pg.inRam) {
        pg.dirty = false;
        n++;
      }
      this.stats.writeback += n;
      return n;
    }
    /** echo 1 > /proc/sys/vm/drop_caches: toza (dirty bo'lmagan) va hech kim map qilmagan page cache sahifalari tashlanadi. */
    dropCaches() {
      let n = 0;
      for (const m of this.cache.values()) for (const [k, pg] of m) if (pg.inRam && !pg.dirty && pg.mappers.size === 0) {
        this.freeFrame(pg);
        m.delete(k);
        n++;
      }
      return n;
    }
    forkProc(parent: MmProc, name?: string) {
      const child = this.spawn(name ?? parent.name, { oomScoreAdj: parent.oomScoreAdj, cgroup: parent.cgroup?.name });
      if (this.overcommit === 2) {
        const need = parent.regions.reduce((n, r) => n + r.committed, 0);
        if (this.committed + need > this.commitLimit) {
          child.alive = false;
          this.procs.pop();
          this.log(`fork(${parent.name}): ENOMEM (Committed_AS ${this.committed} + ${need} > CommitLimit ${this.commitLimit})`);
          return null;
        }
      }
      for (const r of parent.regions) {
        const cr: MmRegion = { ...r, id: this.nextId++, map: new Map() };
        for (const [k, pg] of r.map) {
          pg.mappers.add(child);
          cr.map.set(k, pg);
        }
        child.regions.push(cr);
      }
      return child;
    }
    unmapRegion(p: MmProc, r: MmRegion) {
      for (const pg of r.map.values()) {
        pg.mappers.delete(p);
        if (pg.kind === "anon" && pg.mappers.size === 0) {
          if (pg.inRam) this.freeFrame(pg);
          if (pg.swapped) {
            pg.swapped = false;
            this.swapUsed--;
          }
        }
      }
      r.map.clear();
      p.regions = p.regions.filter((x) => x !== r);
    }
    exitProc(p: MmProc) {
      for (const r of [...p.regions]) this.unmapRegion(p, r);
      p.alive = false;
    }
    statusOf(p: MmProc) {
      let anon = 0, file = 0, swap = 0, pss = 0, vm = 0;
      for (const r of p.regions) {
        vm += r.pages;
        for (const pg of r.map.values()) {
          if (pg.inRam) {
            if (pg.kind === "anon") anon++;
            else file++;
            pss += 1 / Math.max(1, pg.mappers.size);
          } else if (pg.swapped) swap++;
        }
      }
      const kb = this.pageKb;
      return {
        pid: p.pid, name: p.name, alive: p.alive,
        VmSize: vm * kb, VmRSS: (anon + file) * kb, RssAnon: anon * kb, RssFile: file * kb, VmSwap: swap * kb,
        Pss: Math.round(pss * kb), minflt: p.minflt, majflt: p.majflt,
        rssPages: anon + file, swapPages: swap,
      };
    }
    /** /proc/meminfo ning soddalashtirilgan ko'rinishi (kB). MemAvailable = MemFree + page cache (modelda hammasi qaytariladigan). */
    meminfo() {
      let cached = 0, dirty = 0, anon = 0;
      for (const m of this.cache.values()) for (const pg of m.values()) if (pg.inRam) {
        cached++;
        if (pg.dirty) dirty++;
      }
      const seen = new Set<MmPage>();
      for (const p of this.procs) for (const r of p.regions) for (const pg of r.map.values()) if (pg.kind === "anon" && pg.inRam && !seen.has(pg)) {
        seen.add(pg);
        anon++;
      }
      const kb = this.pageKb;
      const free = this.ram - this.frames;
      return {
        MemTotal: this.ram * kb, MemFree: free * kb, MemAvailable: (free + cached) * kb, Cached: cached * kb, Dirty: dirty * kb,
        AnonPages: anon * kb, SwapTotal: this.swap * kb, SwapFree: (this.swap - this.swapUsed) * kb,
        CommitLimit: this.commitLimit * kb, Committed_AS: this.committed * kb,
      };
    }
    /** ps aux ga o'xshash jadval. */
    ps() {
      table(this.procs.filter((p) => p.alive).map((p) => {
        const s = this.statusOf(p);
        return { PID: p.pid, NAME: p.name, "VSZ(kB)": s.VmSize, "RSS(kB)": s.VmRSS, "PSS(kB)": s.Pss, "SWAP(kB)": s.VmSwap, MINFLT: p.minflt, MAJFLT: p.majflt };
      }));
    }
  }
  const mm = { System: MmSystem };

  // ---------------------------------------------------------------- perm: ruxsat bitlari va tekshiruvi
  const S_IFMT: Record<string, number> = { file: 0o100000, dir: 0o040000, symlink: 0o120000, fifo: 0o010000, chr: 0o020000, blk: 0o060000, sock: 0o140000 };
  const TYPE_CHAR: Record<string, string> = { file: "-", dir: "d", symlink: "l", fifo: "p", chr: "c", blk: "b", sock: "s" };
  /** 0o4755 -> "rwsr-xr-x" (ls -l uslubi, setuid/setgid/sticky bilan). */
  function permString(mode: number) {
    const b = (bit: number, ch: string) => (mode & bit ? ch : "-");
    const x = (exec: number, special: number, on: string, off: string) => (mode & special ? (mode & exec ? on : off) : mode & exec ? "x" : "-");
    return (
      b(0o400, "r") + b(0o200, "w") + x(0o100, 0o4000, "s", "S") +
      b(0o040, "r") + b(0o020, "w") + x(0o010, 0o2000, "s", "S") +
      b(0o004, "r") + b(0o002, "w") + x(0o001, 0o1000, "t", "T")
    );
  }
  /** "rwxr-x---" yoki "u=rwx,g=rx" emas, faqat 9/10 belgili ko'rinish -> son. */
  function parsePerm(s: string) {
    const t = s.length === 10 ? s.slice(1) : s;
    if (t.length !== 9) fail("perm.parse", `9 belgili ruxsat kutilgan: ${s}`);
    let m = 0;
    const bits = [0o400, 0o200, 0o100, 0o040, 0o020, 0o010, 0o004, 0o002, 0o001];
    for (let i = 0; i < 9; i++) {
      const c = t[i];
      if (c === "-" || c === "S" || c === "T") {
        if (c === "S") m |= i === 2 ? 0o4000 : 0o2000;
        if (c === "T") m |= 0o1000;
        continue;
      }
      m |= bits[i];
      if (c === "s") m |= i === 2 ? 0o4000 : 0o2000;
      if (c === "t") m |= 0o1000;
    }
    return m;
  }
  type Cred = { uid: number; gid: number; groups?: number[]; caps?: string[] };
  type Owner = { mode: number; uid: number; gid: number };
  /**
   * Klassik UNIX tekshiruvi (inode_permission soddalashtirilgan): egasi bo'lsa faqat owner bitlari, aks holda guruh a'zosi
   * bo'lsa group bitlari, aks holda other. uid 0 (yoki CAP_DAC_OVERRIDE) r/w ni chetlab o'tadi; x uchun kamida bitta x bit kerak.
   */
  function checkAccess(cred: Cred, f: Owner & { type?: string }, want: string) {
    const caps = new Set(cred.caps ?? (cred.uid === 0 ? ["CAP_DAC_OVERRIDE", "CAP_DAC_READ_SEARCH", "CAP_FOWNER", "CAP_CHOWN"] : []));
    const need = { r: want.includes("r"), w: want.includes("w"), x: want.includes("x") };
    let bits: number;
    if (cred.uid === f.uid) bits = (f.mode >> 6) & 7;
    else if (cred.gid === f.gid || (cred.groups ?? []).includes(f.gid)) bits = (f.mode >> 3) & 7;
    else bits = f.mode & 7;
    const ok = (!need.r || bits & 4) && (!need.w || bits & 2) && (!need.x || bits & 1);
    if (ok) return true;
    if (caps.has("CAP_DAC_OVERRIDE")) {
      if (!need.x || f.type === "dir" || f.mode & 0o111) return true;
    }
    if (caps.has("CAP_DAC_READ_SEARCH") && !need.w && (!need.x || f.type === "dir")) return true;
    return false;
  }
  /** umask qo'llash: 0o666 & ~0o022 = 0o644. */
  const applyUmask = (mode: number, umask: number) => mode & ~umask & 0o7777;
  const perm = { string: permString, parse: parsePerm, check: checkAccess, umask: applyUmask, octal: (m: number) => m.toString(8).padStart(4, "0") };

  // ---------------------------------------------------------------- fs: inode'li fayl tizimi
  type FsType = "file" | "dir" | "symlink" | "fifo";
  type Inode = { ino: number; type: FsType; mode: number; uid: number; gid: number; nlink: number; size: number; blocks: number[]; target?: string; mtime: number; ctime: number };
  // "Disk" va xotiradagi holat bir xil kalitli Map: "ibitmap", "bbitmap", "inode:N", "data:N".
  type FsVal = number[] | Inode | Record<string, number> | string | null;
  type JournalMode = "none" | "ordered" | "data" | "writeback";
  class FsError extends Error {
    constructor(public code: string, msg: string) {
      super(`${code}: ${msg}`);
    }
  }
  class FileSystem {
    blocks: number;
    inodes: number;
    blockSize: number;
    journal: JournalMode;
    mem = new Map<string, FsVal>();
    disk = new Map<string, FsVal>();
    dirty: string[] = [];
    clock = 0;
    cred: Cred = { uid: 0, gid: 0 };
    umask = 0o022;
    openFiles = new Map<number, { ino: number; path: string; count: number }>();
    /** Kernel ochiq fayl tavsiflari ushlab turgan inode'lar (ino -> soni). */
    private held = new Map<number, number>();
    trace: boolean;
    writes: string[] = [];
    /** Katalog yozuvlari saqlanadigan bloklar (metadata); qolgan data bloklar - fayl ma'lumoti. */
    private dirBlocks = new Set<number>([0]);
    constructor(o: { blocks?: number; inodes?: number; blockSize?: number; journal?: JournalMode; trace?: boolean } = {}) {
      this.blocks = o.blocks ?? 64;
      this.inodes = o.inodes ?? 32;
      this.blockSize = o.blockSize ?? 4096;
      this.journal = o.journal ?? "none";
      this.trace = o.trace ?? false;
      // ino 0 ishlatilmaydi, 1 - ext4'da bad blocks, 2 - root katalog (ext4 bilan bir xil).
      this.set("ibitmap", [0, 1, 2]);
      this.set("bbitmap", [0]);
      this.set("inode:2", { ino: 2, type: "dir", mode: 0o755, uid: 0, gid: 0, nlink: 2, size: this.blockSize, blocks: [0], mtime: 0, ctime: 0 });
      this.set("data:0", { ".": 2, "..": 2 });
      this.sync();
      this.writes = [];
    }
    // ---- past daraja: kalitlar
    private get<T extends FsVal>(k: string) {
      return structuredClone(this.mem.get(k)) as T;
    }
    private set(k: string, v: FsVal) {
      this.mem.set(k, structuredClone(v));
      if (!this.dirty.includes(k)) this.dirty.push(k);
    }
    private err(code: string, msg: string): never {
      throw new FsError(code, msg);
    }
    private inode(ino: number) {
      return this.get<Inode>(`inode:${ino}`) ?? this.err("EIO", `inode ${ino} yo'q`);
    }
    private allocInode() {
      const bm = this.get<number[]>("ibitmap");
      for (let i = 3; i <= this.inodes; i++) if (!bm.includes(i)) {
        this.set("ibitmap", [...bm, i].sort((a, b) => a - b));
        return i;
      }
      return this.err("ENOSPC", "bo'sh inode qolmadi (df -i)");
    }
    private allocBlock() {
      const bm = this.get<number[]>("bbitmap");
      for (let i = 0; i < this.blocks; i++) if (!bm.includes(i)) {
        this.set("bbitmap", [...bm, i].sort((a, b) => a - b));
        return i;
      }
      return this.err("ENOSPC", "diskda joy qolmadi");
    }
    private freeInode(ino: number) {
      const n = this.inode(ino);
      this.set("bbitmap", this.get<number[]>("bbitmap").filter((b) => !n.blocks.includes(b)));
      for (const b of n.blocks) {
        this.set(`data:${b}`, null);
        this.dirBlocks.delete(b);
      }
      this.set("ibitmap", this.get<number[]>("ibitmap").filter((i) => i !== ino));
      this.set(`inode:${ino}`, null);
    }
    // ---- yo'llar
    private parts(path: string) {
      if (!path.startsWith("/")) this.err("EINVAL", `yo'l / bilan boshlanishi kerak: ${path}`);
      return path.split("/").filter(Boolean);
    }
    private entries(dir: Inode) {
      return this.get<Record<string, number>>(`data:${dir.blocks[0]}`);
    }
    /** Yo'lni inode'ga aylantiradi (path walk). steps - har komponentda qaysi katalogdan qaysi inode topildi. */
    resolve(path: string, o: { follow?: boolean; steps?: string[]; hops?: number } = {}): Inode {
      let cur = this.inode(2);
      const parts = this.parts(path);
      let hops = o.hops ?? 0;
      for (let i = 0; i < parts.length; i++) {
        if (cur.type !== "dir") this.err("ENOTDIR", `${parts.slice(0, i).join("/")} katalog emas`);
        if (!checkAccess(this.cred, cur, "x")) this.err("EACCES", `/${parts.slice(0, i).join("/")} katalogiga x (search) ruxsati yo'q`);
        const ents = this.entries(cur);
        const ino = ents[parts[i]];
        if (ino === undefined) this.err("ENOENT", `${"/" + parts.slice(0, i + 1).join("/")} topilmadi`);
        o.steps?.push(`${parts[i]} -> inode ${ino}`);
        const next = this.inode(ino);
        const last = i === parts.length - 1;
        if (next.type === "symlink" && (!last || o.follow !== false)) {
          if (++hops > 40) this.err("ELOOP", "symlink'lar juda ko'p (40)");
          const t = next.target!;
          const base = t.startsWith("/") ? [] : parts.slice(0, i);
          const rest = parts.slice(i + 1);
          o.steps?.push(`${parts[i]} symlink -> ${t}`);
          return this.resolve("/" + [...base, ...t.split("/").filter(Boolean), ...rest].join("/"), { ...o, hops });
        }
        cur = next;
      }
      return cur;
    }
    private parent(path: string) {
      const parts = this.parts(path);
      if (!parts.length) this.err("EEXIST", "/ ni qayta yaratib bo'lmaydi");
      const name = parts[parts.length - 1];
      if (name.length > 255) this.err("ENAMETOOLONG", "nom 255 baytdan uzun");
      const dir = this.resolve("/" + parts.slice(0, -1).join("/"));
      if (dir.type !== "dir") this.err("ENOTDIR", "ota yo'l katalog emas");
      return { dir, name };
    }
    private addEntry(dir: Inode, name: string, ino: number) {
      if (!checkAccess(this.cred, dir, "wx")) this.err("EACCES", `katalogga yozish (w+x) ruxsati yo'q`);
      const ents = this.entries(dir);
      if (name in ents) this.err("EEXIST", `${name} allaqachon bor`);
      ents[name] = ino;
      this.set(`data:${dir.blocks[0]}`, ents);
      dir.mtime = ++this.clock;
      this.set(`inode:${dir.ino}`, dir);
    }
    private newInode(type: FsType, mode: number, extra: Partial<Inode> = {}) {
      const ino = this.allocInode();
      const n: Inode = { ino, type, mode: applyUmask(mode, this.umask), uid: this.cred.uid, gid: this.cred.gid, nlink: 1, size: 0, blocks: [], mtime: ++this.clock, ctime: this.clock, ...extra };
      this.set(`inode:${ino}`, n);
      return n;
    }
    private log(msg: string) {
      if (this.trace) console.log(msg);
    }
    // ---- foydalanuvchi
    /** Keyingi amallar shu foydalanuvchi nomidan (uid, gid, qo'shimcha guruhlar). */
    as(cred: Cred) {
      this.cred = cred;
      return this;
    }
    mkdir(path: string, mode = 0o777) {
      const { dir, name } = this.parent(path);
      const b = this.allocBlock();
      this.dirBlocks.add(b);
      const n = this.newInode("dir", mode, { nlink: 2, blocks: [b], size: this.blockSize });
      this.set(`data:${b}`, { ".": n.ino, "..": dir.ino });
      this.addEntry(dir, name, n.ino);
      const d = this.inode(dir.ino);
      d.nlink++;
      this.set(`inode:${d.ino}`, d);
      this.log(`mkdir ${path} -> inode ${n.ino}`);
      return n.ino;
    }
    /** Faylni yaratadi yoki ustidan yozadi (O_CREAT|O_TRUNC). Kontent blockSize bo'laklarga bo'linadi. */
    writeFile(path: string, data: string, o: { mode?: number; append?: boolean } = {}) {
      let n: Inode;
      try {
        n = this.resolve(path);
        if (n.type === "dir") this.err("EISDIR", path);
        if (!checkAccess(this.cred, n, "w")) this.err("EACCES", `${path} ga yozish ruxsati yo'q`);
      } catch (e) {
        if (!(e instanceof FsError) || e.code !== "ENOENT") throw e;
        const { dir, name } = this.parent(path);
        n = this.newInode("file", o.mode ?? 0o666);
        this.addEntry(dir, name, n.ino);
        n = this.inode(n.ino);
      }
      const old = o.append ? this.read(n) : "";
      return this.store(n, old + data);
    }
    private store(n: Inode, text: string) {
      const need = Math.max(0, Math.ceil(text.length / this.blockSize));
      while (n.blocks.length < need) n.blocks.push(this.allocBlock());
      const extra = n.blocks.splice(need);
      if (extra.length) this.set("bbitmap", this.get<number[]>("bbitmap").filter((b) => !extra.includes(b)));
      n.blocks.forEach((b, i) => this.set(`data:${b}`, text.slice(i * this.blockSize, (i + 1) * this.blockSize)));
      for (const b of extra) this.set(`data:${b}`, null);
      n.size = text.length;
      n.mtime = ++this.clock;
      this.set(`inode:${n.ino}`, n);
      return n.ino;
    }
    appendFile(path: string, data: string) {
      return this.writeFile(path, data, { append: true });
    }
    private read(n: Inode) {
      return n.blocks.map((b) => {
        const v = this.mem.get(`data:${b}`);
        return typeof v === "string" ? v : "\u0000".repeat(this.blockSize);
      }).join("").slice(0, n.size);
    }
    readFile(path: string) {
      const n = this.resolve(path);
      if (n.type === "dir") this.err("EISDIR", path);
      if (!checkAccess(this.cred, n, "r")) this.err("EACCES", `${path} ni o'qish ruxsati yo'q`);
      return this.read(n);
    }
    stat(path: string, o: { follow?: boolean } = {}) {
      const n = this.resolve(path, { follow: o.follow ?? true });
      return { ino: n.ino, type: n.type, mode: perm.octal(n.mode), perms: TYPE_CHAR[n.type] + permString(n.mode), nlink: n.nlink, uid: n.uid, gid: n.gid, size: n.size, blocks: n.blocks.length, mtime: n.mtime, ...(n.target ? { target: n.target } : {}) };
    }
    lstat(path: string) {
      return this.stat(path, { follow: false });
    }
    /** Katalog yozuvlari: nom -> inode (ls -i). */
    ls(path = "/") {
      const d = this.resolve(path);
      if (d.type !== "dir") this.err("ENOTDIR", path);
      if (!checkAccess(this.cred, d, "r")) this.err("EACCES", `${path} ni o'qish ruxsati yo'q`);
      return Object.entries(this.entries(d)).map(([name, ino]) => ({ name, ino }));
    }
    /** ls -li ko'rinishida chiqaradi. */
    lsl(path = "/") {
      const rows = this.ls(path).filter((e) => e.name !== "." && e.name !== "..").map((e) => {
        const n = this.inode(e.ino);
        return { inode: n.ino, perms: TYPE_CHAR[n.type] + permString(n.mode), links: n.nlink, uid: n.uid, gid: n.gid, size: n.size, name: e.name + (n.type === "symlink" ? ` -> ${n.target}` : "") };
      });
      table(rows);
    }
    link(existing: string, newPath: string) {
      const n = this.resolve(existing, { follow: false });
      if (n.type === "dir") this.err("EPERM", "katalogga hard link qilib bo'lmaydi");
      const { dir, name } = this.parent(newPath);
      this.addEntry(dir, name, n.ino);
      const m = this.inode(n.ino);
      m.nlink++;
      m.ctime = ++this.clock;
      this.set(`inode:${m.ino}`, m);
    }
    symlink(target: string, path: string) {
      const { dir, name } = this.parent(path);
      const n = this.newInode("symlink", 0o777, { target, size: target.length });
      // Symlink'ning ruxsatlari ishlatilmaydi: Linux'da ular doim lrwxrwxrwx.
      n.mode = 0o777;
      this.set(`inode:${n.ino}`, n);
      this.addEntry(dir, name, n.ino);
    }
    readlink(path: string) {
      const n = this.resolve(path, { follow: false });
      if (n.type !== "symlink") this.err("EINVAL", `${path} symlink emas`);
      return n.target!;
    }
    mkfifo(path: string, mode = 0o666) {
      const { dir, name } = this.parent(path);
      const n = this.newInode("fifo", mode);
      this.addEntry(dir, name, n.ino);
    }
    private removeEntry(path: string, wantDir: boolean) {
      const { dir, name } = this.parent(path);
      const ents = this.entries(dir);
      const ino = ents[name] ?? this.err("ENOENT", path);
      const n = this.inode(ino);
      if (wantDir && n.type !== "dir") this.err("ENOTDIR", path);
      if (!wantDir && n.type === "dir") this.err("EISDIR", `${path} katalog (rmdir ishlating)`);
      if (!checkAccess(this.cred, dir, "wx")) this.err("EACCES", "katalogdan o'chirish (w+x) ruxsati yo'q");
      // Sticky bit (/tmp): faylni faqat egasi, katalog egasi yoki root o'chira oladi.
      if (dir.mode & 0o1000 && this.cred.uid !== 0 && this.cred.uid !== n.uid && this.cred.uid !== dir.uid) this.err("EPERM", "sticky katalog: fayl sizniki emas");
      if (wantDir && Object.keys(this.entries(n)).length > 2) this.err("ENOTEMPTY", path);
      delete ents[name];
      this.set(`data:${dir.blocks[0]}`, ents);
      const d = this.inode(dir.ino);
      d.mtime = ++this.clock;
      if (wantDir) d.nlink--;
      this.set(`inode:${d.ino}`, d);
      n.nlink -= wantDir ? 2 : 1;
      n.ctime = ++this.clock;
      this.set(`inode:${n.ino}`, n);
      if (n.nlink <= 0 && !this.isOpen(ino)) this.freeInode(ino);
      return ino;
    }
    unlink(path: string) {
      this.removeEntry(path, false);
    }
    rmdir(path: string) {
      this.removeEntry(path, true);
    }
    /** rename(2): bir katalog ichida yoki kataloglar orasida; maqsad bor bo'lsa atomik almashtiriladi. */
    rename(from: string, to: string) {
      const src = this.parent(from);
      const ino = this.entries(src.dir)[src.name] ?? this.err("ENOENT", from);
      const dst = this.parent(to);
      if (!checkAccess(this.cred, src.dir, "wx") || !checkAccess(this.cred, dst.dir, "wx")) this.err("EACCES", "rename uchun ikkala katalogda w+x kerak");
      const old = this.entries(dst.dir)[dst.name];
      if (old === ino) return;
      const moved = this.inode(ino);
      const isDir = moved.type === "dir";
      if (isDir) {
        // Katalogni o'zining ichiga ko'chirib bo'lmaydi: dst ota-bobolari orasida ino bo'lsa EINVAL.
        for (let d = dst.dir; ; d = this.inode(this.entries(d)[".."])) {
          if (d.ino === ino) this.err("EINVAL", `${from} ni o'z ichiga ko'chirib bo'lmaydi`);
          if (this.entries(d)[".."] === d.ino) break;
        }
      }
      if (old !== undefined) {
        const o = this.inode(old);
        if (isDir && o.type !== "dir") this.err("ENOTDIR", `${to} katalog emas`);
        if (!isDir && o.type === "dir") this.err("EISDIR", `${to} katalog`);
        if (o.type === "dir" && Object.keys(this.entries(o)).length > 2) this.err("ENOTEMPTY", to);
      }
      const sd = this.entries(src.dir);
      delete sd[src.name];
      this.set(`data:${src.dir.blocks[0]}`, sd);
      const dd = this.entries(dst.dir);
      dd[dst.name] = ino;
      this.set(`data:${dst.dir.blocks[0]}`, dd);
      // Katalog boshqa otaga ko'chsa: ".." yangi otaga ko'rsatadi, eski ota nlink'i kamayadi, yangisiniki oshadi.
      if (isDir && src.dir.ino !== dst.dir.ino) {
        const me = this.entries(moved);
        me[".."] = dst.dir.ino;
        this.set(`data:${moved.blocks[0]}`, me);
        const sp = this.inode(src.dir.ino);
        sp.nlink--;
        this.set(`inode:${sp.ino}`, sp);
        const dp = this.inode(dst.dir.ino);
        dp.nlink++;
        this.set(`inode:${dp.ino}`, dp);
      }
      if (old !== undefined) {
        const n = this.inode(old);
        n.nlink -= n.type === "dir" ? 2 : 1;
        this.set(`inode:${old}`, n);
        if (n.type === "dir") {
          const dp = this.inode(dst.dir.ino);
          dp.nlink--;
          this.set(`inode:${dp.ino}`, dp);
        }
        if (n.nlink <= 0 && !this.isOpen(old)) this.freeInode(old);
      }
    }
    chmod(path: string, mode: number) {
      const n = this.resolve(path);
      if (this.cred.uid !== 0 && this.cred.uid !== n.uid) this.err("EPERM", "chmod faqat egasi yoki root");
      n.mode = mode & 0o7777;
      n.ctime = ++this.clock;
      this.set(`inode:${n.ino}`, n);
    }
    chown(path: string, uid: number, gid = -1) {
      const n = this.resolve(path);
      if (this.cred.uid !== 0) this.err("EPERM", "chown faqat root (CAP_CHOWN)");
      n.uid = uid;
      if (gid >= 0) n.gid = gid;
      // Katalog bo'lmagan faylda egasi o'zgarsa setuid tushiriladi, setgid esa guruh x biti bo'lsa (Linux chown(2) kabi).
      if (n.type !== "dir") n.mode &= ~(0o4000 | (n.mode & 0o010 ? 0o2000 : 0));
      this.set(`inode:${n.ino}`, n);
    }
    /** access(2): joriy foydalanuvchi uchun "r", "w", "x" yoki ularning birikmasi. */
    access(path: string, want: string) {
      try {
        return checkAccess(this.cred, this.resolve(path), want);
      } catch (e) {
        if (e instanceof FsError) return false;
        throw e;
      }
    }
    /** Ochiq fayl: o'chirilsa ham (unlink) yopilguncha inode va bloklar saqlanadi. */
    open(path: string) {
      const n = this.resolve(path);
      // Eng kichik bo'sh fd (0, 1, 2 - stdin/stdout/stderr band).
      let fd = 3;
      while (this.openFiles.has(fd)) fd++;
      this.openFiles.set(fd, { ino: n.ino, path, count: 1 });
      return {
        fd,
        ino: n.ino,
        read: () => this.read(this.inode(n.ino)),
        close: () => {
          if (!this.openFiles.delete(fd)) return;
          this.releaseIfUnlinked(n.ino);
        },
      };
    }
    private isOpen(ino: number) {
      return (this.held.get(ino) ?? 0) > 0 || [...this.openFiles.values()].some((f) => f.ino === ino);
    }
    private releaseIfUnlinked(ino: number) {
      const m = this.get<Inode | null>(`inode:${ino}`);
      if (m && m.nlink <= 0 && !this.isOpen(ino)) this.freeInode(ino);
    }
    /** Kernel open(2): inode ochiq tavsif yopilguncha saqlanadi (unlink qilinsa ham). */
    hold(ino: number) {
      this.held.set(ino, (this.held.get(ino) ?? 0) + 1);
    }
    release(ino: number) {
      const k = (this.held.get(ino) ?? 0) - 1;
      if (k > 0) this.held.set(ino, k);
      else this.held.delete(ino);
      this.releaseIfUnlinked(ino);
    }
    /** Ochiq fd orqali o'qish: yo'l emas, saqlangan inode ishlatiladi (ruxsat open paytida tekshirilgan). */
    readIno(ino: number) {
      return this.read(this.inode(ino));
    }
    /** Ochiq fd orqali yozish: butun kontentni saqlangan inode'ga yozadi. */
    writeIno(ino: number, text: string) {
      const n = this.inode(ino);
      if (n.type === "dir") this.err("EISDIR", `inode ${ino} katalog`);
      return this.store(n, text);
    }
    /** lsof +L1: o'chirilgan, lekin hali ochiq fayllar (disk joyini ushlab turadi). */
    deletedOpen() {
      return [...this.openFiles.entries()].filter(([, f]) => (this.get<Inode | null>(`inode:${f.ino}`)?.nlink ?? 0) <= 0).map(([fd, f]) => {
        const n = this.inode(f.ino);
        return { fd, path: `${f.path} (deleted)`, ino: f.ino, size: n.size, blocks: n.blocks.length };
      });
    }
    /** df va df -i. */
    df() {
      const b = this.get<number[]>("bbitmap").length, i = this.get<number[]>("ibitmap").filter((x) => x >= 2).length;
      // Inode 1 band (zaxira), 2 - root, 3..N - fayllar: jami N - 1 ta, iused root'ni ham sanaydi (df -i kabi).
      return { blocks: this.blocks, used: b, avail: this.blocks - b, inodes: this.inodes - 1, iused: i, ifree: this.inodes - 1 - i };
    }
    tree(path = "/", indent = "") {
      const lines: string[] = [];
      const walk = (p: string, ind: string) => {
        for (const e of this.ls(p)) {
          if (e.name === "." || e.name === "..") continue;
          const n = this.inode(e.ino);
          lines.push(`${ind}${e.name}${n.type === "dir" ? "/" : n.type === "symlink" ? ` -> ${n.target}` : ""}  [inode ${n.ino}]`);
          if (n.type === "dir") walk(p.replace(/\/$/, "") + "/" + e.name, ind + "  ");
        }
      };
      walk(path, indent);
      console.log(lines.join("\n"));
    }

    // ---- diskka yozish, journal va crash
    /** Hozirgi xotiradagi o'zgarishlarni diskka yozish tartibi (blok yozuvlari ro'yxati). */
    private plan(): { key: string; to: "journal" | "home" | "commit"; v?: FsVal }[] {
      const keys = [...this.dirty];
      const data = keys.filter((k) => k.startsWith("data:") && this.isFileData(k));
      const meta = keys.filter((k) => !data.includes(k));
      const home = (ks: string[]) => ks.map((k) => ({ key: k, to: "home" as const, v: this.mem.get(k) }));
      const jr = (ks: string[]) => ks.map((k) => ({ key: k, to: "journal" as const, v: this.mem.get(k) }));
      const commit = [{ key: "commit", to: "commit" as const }];
      switch (this.journal) {
        case "none":
          return home(keys);
        case "ordered":
          // Fayl ma'lumoti avval o'z joyiga, keyin metadata journal'ga va commit, keyin checkpoint.
          // Bo'shatilgan bloklar (qiymati null) commit'dan keyingina qayta ishlatiladi/tozalanadi, xuddi ext4 kabi.
          {
            const freed = data.filter((k) => this.mem.get(k) == null);
            const live = data.filter((k) => !freed.includes(k));
            return [...home(live), ...jr(meta), ...commit, ...home(meta), ...home(freed)];
          }
        case "writeback":
          // Metadata journal'da, fayl ma'lumoti tartibsiz: commit'dan keyin yozilishi mumkin.
          return [...jr(meta), ...commit, ...home(meta), ...home(data)];
        case "data":
          return [...jr(keys), ...commit, ...home(keys)];
      }
    }
    private isFileData(k: string) {
      return !this.dirBlocks.has(Number(k.slice(5)));
    }
    /** sync(2) / fsync: hamma o'zgarishlar diskka yoziladi. Qaytaradi: blok yozuvlari ro'yxati. */
    sync() {
      return this.flush(Infinity).writes;
    }
    fsync(_path?: string) {
      // Modelda (ext4 kabi) fsync joriy journal tranzaksiyasini to'liq commit qiladi.
      return this.sync();
    }
    private flush(limit: number) {
      const plan = this.plan();
      const journal: { key: string; v?: FsVal }[] = [];
      let committed = false;
      const writes: string[] = [];
      for (let i = 0; i < plan.length && i < limit; i++) {
        const w = plan[i];
        writes.push(w.to === "commit" ? "journal: COMMIT" : `${w.to === "journal" ? "journal" : "joyiga"}: ${w.key}`);
        if (w.to === "home") this.disk.set(w.key, structuredClone(w.v ?? null));
        else if (w.to === "journal") journal.push({ key: w.key, v: w.v });
        else committed = true;
      }
      const complete = limit >= plan.length;
      if (complete) this.dirty = [];
      this.writes.push(...writes);
      return { writes, complete, journal, committed };
    }
    /**
     * Elektr o'chishi: diskka faqat birinchi `afterWrites` ta blok yozuvi yetib boradi, xotira yo'qoladi.
     * Keyin "qayta yuklash": journal'da COMMIT bo'lgan tranzaksiya qayta o'ynaladi (replay), commit'siz qismi tashlanadi.
     */
    crash(o: { afterWrites?: number } = {}) {
      const r = this.flush(o.afterWrites ?? 0);
      let replayed = 0;
      if (this.journal !== "none" && r.committed) {
        for (const j of r.journal) {
          this.disk.set(j.key, structuredClone(j.v ?? null));
          replayed++;
        }
      }
      this.mem = new Map([...this.disk].map(([k, v]) => [k, structuredClone(v)]));
      // Katalog bloklari ro'yxati diskdagi holatdan qayta tiklanadi (yozilmagan rmdir katalogni qaytarishi mumkin).
      this.dirBlocks = new Set<number>();
      for (const [k, v] of this.mem) if (k.startsWith("inode:") && v && (v as Inode).type === "dir") for (const b of (v as Inode).blocks) this.dirBlocks.add(b);
      this.dirty = [];
      this.openFiles.clear();
      this.held.clear();
      return { written: r.writes, replayed, discarded: this.journal !== "none" && !r.committed ? r.journal.length : 0 };
    }
    /** fsck: diskdagi holatni izchillikka tekshiradi. Bo'sh ro'yxat - fayl tizimi izchil. */
    fsck() {
      const problems: string[] = [];
      const ib = (this.disk.get("ibitmap") as number[]) ?? [];
      const bb = (this.disk.get("bbitmap") as number[]) ?? [];
      const refs = new Map<number, number>();
      const owner = new Map<number, number>();
      const seen = new Set<number>();
      const walk = (ino: number) => {
        if (seen.has(ino)) return;
        seen.add(ino);
        const n = this.disk.get(`inode:${ino}`) as Inode | null | undefined;
        if (!n) return;
        for (const b of n.blocks) {
          if (!bb.includes(b)) problems.push(`inode ${ino}: ${b}-blok bitmap'da bo'sh deb belgilangan`);
          if (owner.has(b) && owner.get(b) !== ino) problems.push(`${b}-blok ikki inode'da: ${owner.get(b)} va ${ino}`);
          owner.set(b, ino);
        }
        if (n.type !== "dir") return;
        const ents = this.disk.get(`data:${n.blocks[0]}`) as Record<string, number> | null;
        if (!ents) {
          problems.push(`katalog inode ${ino}: yozuvlar bloki yo'q`);
          return;
        }
        for (const [name, child] of Object.entries(ents)) {
          if (name === "." || name === "..") continue;
          refs.set(child, (refs.get(child) ?? 0) + 1);
          const c = this.disk.get(`inode:${child}`) as Inode | null | undefined;
          if (!c || !ib.includes(child)) problems.push(`"${name}" yozuvi bo'sh inode ${child} ga ko'rsatadi`);
          else walk(child);
        }
      };
      walk(2);
      for (const ino of ib) {
        if (ino < 3) continue;
        const n = this.disk.get(`inode:${ino}`) as Inode | null | undefined;
        if (!n) {
          problems.push(`inode ${ino} bitmap'da band, lekin inode yozuvi yo'q`);
          continue;
        }
        if (!refs.has(ino)) problems.push(`inode ${ino} hech qaysi katalogda yo'q (orphan, lost+found ga)`);
        let want = refs.get(ino) ?? 0;
        if (n.type === "dir") {
          // "." o'zi va har bir ichki katalogning ".." yozuvi ham havola.
          const ents = (this.disk.get(`data:${n.blocks[0]}`) as Record<string, number> | null) ?? {};
          want += 1 + Object.entries(ents).filter(([nm, c]) => nm !== "." && nm !== ".." && (this.disk.get(`inode:${c}`) as Inode | null)?.type === "dir").length;
        }
        if (n.nlink !== want) problems.push(`inode ${ino}: nlink ${n.nlink}, lekin ${want} ta havola`);
      }
      for (const b of bb) if (!owner.has(b)) problems.push(`${b}-blok band deb belgilangan, lekin hech kimga tegishli emas (leak)`);
      return problems;
    }
  }
  const fs = { FileSystem, FsError };

  // ---------------------------------------------------------------- Kernel: jarayonlar, fd, pipe, signal modeli
  // Dastur - generator funksiya: function* (sys, argv) { const pid = yield sys.getpid(); ... }.
  // `yield` - kernelga kirish (system call): kernel so'rovni bajaradi va natijani `yield` ning qiymati qilib qaytaradi.
  // fork modelda bola dasturini argument qilib oladi: real C'dagi `if (fork() == 0) { ... }` shoxchasi shu funksiya.
  type Program = (sys: Sys, argv: string[]) => Generator<SysReq, unknown, Yielded>;
  type SysReq = { op: string; args: unknown[] };
  type Handler = "dfl" | "ign" | ((sys: Sys, sig: number) => Generator<SysReq, unknown, Yielded>);
  type Ofd = { kind: "tty" | "pipe-r" | "pipe-w" | "file"; pipe?: Pipe; ino?: number; path?: string; offset: number; flags: string; refs: number };
  type Pipe = { id: number; buf: string; cap: number; readers: number; writers: number };
  type PState = "R" | "S" | "Z" | "T" | "X";
  type Frame = { gen: Generator<SysReq, unknown, Yielded>; sig?: number; saved?: unknown; errno?: string; block?: () => unknown; blockWhat?: string };
  type PidNs = { id: number; parent?: PidNs; next: number; init?: Proc; level: number };
  type Proc = {
    pid: number; ppid: number; pgid: number; sid: number; name: string; argv: string[]; state: PState;
    frames: Frame[]; next: unknown; block?: () => unknown; blockWhat?: string; blockOp?: string; wakeAt?: number;
    fds: Map<number, Ofd>; cloexec: Set<number>; handlers: Map<number, Handler>; restart: Set<number>; mask: Set<number>; pending: number[];
    exit?: { code?: number; signal?: number; core?: boolean }; ns: PidNs; nsPids: Map<PidNs, number>; children: Set<Proc>; parent?: Proc;
    utime: number; uid: number;
  };
  const sysBuilder = () => {
    const mk = (op: string) => (...args: unknown[]): SysReq => ({ op, args });
    const ops = [
      "getpid", "getppid", "fork", "clone", "exec", "exit", "wait", "waitpid", "kill", "signal", "sigprocmask", "pause", "sleep",
      "pipe", "read", "write", "close", "dup", "dup2", "open", "lseek", "unlink", "setsid", "setpgid", "getpgid", "getsid", "yield", "getuid", "raise",
    ] as const;
    return Object.fromEntries(ops.map((o) => [o, mk(o)])) as unknown as Record<(typeof ops)[number], (...a: Yielded[]) => SysReq> & { errno?: string };
  };
  type Sys = ReturnType<typeof sysBuilder>;

  class Kernel {
    procs = new Map<number, Proc>(); // global (root namespace) PID -> jarayon
    nsRoot: PidNs = { id: 0, next: 1, level: 0 };
    pipes = 0;
    pipeSize: number;
    clock = 0;
    steps = 0;
    trace: boolean;
    logs: string[] = [];
    terminal = "";
    private line = "";
    fsys?: FileSystem;
    private nsCount = 0;
    constructor(o: { trace?: boolean; init?: boolean; pipeSize?: number; fs?: FileSystem } = {}) {
      this.trace = o.trace ?? false;
      this.pipeSize = o.pipeSize ?? 65536;
      this.fsys = o.fs;
      if (o.init ?? true) {
        // Oddiy init (systemd yoki tini kabi): bolalarni kutib turadi va har qanday zombie'ni yig'ib oladi.
        const init = this.create("init", [], undefined, this.nsRoot);
        // SIGCHLD uchun bo'sh handler: pause() uziladi va init yana wait() ga qaytadi.
        init.handlers.set(17, function* sigchld(): Generator<SysReq, unknown, Yielded> {
          return undefined;
        });
        init.frames = [{ gen: (function* (sys: Sys): Generator<SysReq, unknown, Yielded> {
          for (;;) {
            const r = yield sys.wait();
            if (r === -1) yield sys.pause();
          }
        })(this.sysFor(init)) }];
        this.nsRoot.init = init;
      }
    }
    private sysFor(p: Proc): Sys {
      const s = sysBuilder();
      Object.defineProperty(s, "errno", { get: () => (p as Proc & { errno?: string }).errno, enumerable: false });
      return s;
    }
    private create(name: string, argv: string[], parent: Proc | undefined, ns: PidNs): Proc {
      const nsPids = new Map<PidNs, number>();
      for (let n: PidNs | undefined = ns; n; n = n.parent) nsPids.set(n, n.next++);
      const pid = nsPids.get(this.nsRoot)!;
      const p: Proc = {
        pid, ppid: parent?.pid ?? 0, pgid: parent?.pgid ?? pid, sid: parent?.sid ?? pid, name, argv, state: "R", frames: [], next: undefined,
        fds: new Map(), cloexec: new Set(), handlers: new Map(), restart: new Set(), mask: new Set(), pending: [], ns, nsPids, children: new Set(), parent,
        utime: 0, uid: parent?.uid ?? 0,
      };
      if (!parent) for (const fd of [0, 1, 2]) p.fds.set(fd, { kind: "tty", offset: 0, flags: "rw", refs: 1 });
      else {
        for (const [fd, o] of parent.fds) {
          o.refs++;
          p.fds.set(fd, o);
          if (o.kind === "pipe-r") o.pipe!.readers++;
          if (o.kind === "pipe-w") o.pipe!.writers++;
        }
        for (const [s, h] of parent.handlers) p.handlers.set(s, h);
        for (const s of parent.mask) p.mask.add(s);
        parent.children.add(p);
      }
      this.procs.set(pid, p);
      return p;
    }
    /** Yangi jarayon (shell'dan ishga tushirilgandek). Ota - init (yoki init yo'q bo'lsa, bu jarayonning o'zi PID 1). */
    spawn(prog: Program, o: { name?: string; argv?: string[]; uid?: number } = {}) {
      const parent = this.nsRoot.init;
      const p = this.create(o.name ?? prog.name ?? "prog", o.argv ?? [], parent, this.nsRoot);
      if (!parent) {
        this.nsRoot.init = p;
        for (const fd of [0, 1, 2]) p.fds.set(fd, { kind: "tty", offset: 0, flags: "rw", refs: 1 });
      }
      if (o.uid !== undefined) p.uid = o.uid;
      // spawn = fork + exec: exec funksiya handler'larni default'ga qaytaradi.
      for (const [s, h] of p.handlers) if (typeof h === "function") p.handlers.delete(s);
      p.frames = [{ gen: prog(this.sysFor(p), p.argv) }];
      return this.localPid(p, this.nsRoot);
    }
    localPid(p: Proc, ns: PidNs) {
      return p.nsPids.get(ns) ?? 0;
    }
    private fmtArgs(args: unknown[]) {
      return args.map((a) => (typeof a === "string" ? JSON.stringify(a.length > 32 ? a.slice(0, 32) + "..." : a) : typeof a === "function" ? (a.name || "fn") : Array.isArray(a) || (a && typeof a === "object") ? JSON.stringify(a) : String(a))).join(", ");
    }
    private log(p: Proc, msg: string) {
      const line = `[pid ${String(p.pid).padStart(3)}] ${msg}`;
      this.logs.push(line);
      if (this.trace) console.log(line);
    }
    private tty(text: string) {
      this.terminal += text;
      this.line += text;
      let i: number;
      while ((i = this.line.indexOf("\n")) >= 0) {
        console.log(this.line.slice(0, i));
        this.line = this.line.slice(i + 1);
      }
    }
    private err(p: Proc, e: string) {
      (p as Proc & { errno?: string }).errno = e;
      return -1;
    }
    private lowestFd(p: Proc) {
      let fd = 0;
      while (p.fds.has(fd)) fd++;
      return fd;
    }
    private closeOfd(o: Ofd) {
      o.refs--;
      if (o.kind === "pipe-r") o.pipe!.readers--;
      if (o.kind === "pipe-w") o.pipe!.writers--;
      if (o.kind === "file" && o.refs === 0) this.fsys!.release(o.ino!);
    }
    // ---- signallar
    private post(p: Proc, sig: number, fromAncestor = false) {
      if (p.state === "Z" || p.state === "X") return;
      const h = p.handlers.get(sig) ?? "dfl";
      // PID 1 (namespace init) ga default harakatli signal yetib bormaydi (handler o'rnatilmagan bo'lsa).
      // Istisno: ota namespace'dan kelgan SIGKILL/SIGSTOP ichki namespace init'iga yetadi; root init'ga hech qachon.
      const forced = (sig === 9 || sig === 19) && fromAncestor && p.ns !== this.nsRoot;
      if (p === p.ns.init && h === "dfl" && !forced) {
        if (SIGNALS[sigName(sig)]?.action === "ign") return;
        this.log(p, `--- ${sigName(sig)} e'tiborsiz: PID 1 da handler yo'q ---`);
        return;
      }
      // SIGCONT kutilayotgan stop signallarini, stop signali esa kutilayotgan SIGCONT'ni bekor qiladi (prepare_signal).
      const STOPS = [19, 20, 21, 22];
      if (sig === 18) p.pending = p.pending.filter((s) => !STOPS.includes(s));
      else if (STOPS.includes(sig)) p.pending = p.pending.filter((s) => s !== 18);
      if (sig === 18 && p.state === "T") p.state = p.block ? "S" : "R";
      if (h === "ign" && sig !== 9 && sig !== 19) return;
      if (!p.pending.includes(sig)) p.pending.push(sig);
    }
    /** Kutilayotgan signallarni yetkazadi. true - jarayon to'xtadi yoki o'ldi. */
    private deliver(p: Proc): boolean {
      // To'xtagan (T) jarayon SIGCONT'gacha signallarni qayta ishlamaydi: faqat SIGKILL uni o'ldiradi.
      if (p.state === "T") {
        if (!p.pending.includes(9)) return true;
        p.pending = p.pending.filter((s) => s !== 9);
        this.log(p, `--- SIGKILL ---`);
        this.doExit(p, { signal: 9 });
        return true;
      }
      for (let i = 0; i < p.pending.length; i++) {
        const sig = p.pending[i];
        if (p.mask.has(sig) && sig !== 9 && sig !== 19) continue;
        p.pending.splice(i--, 1);
        const h = sig === 9 || sig === 19 ? "dfl" : p.handlers.get(sig) ?? "dfl";
        this.log(p, `--- ${sigName(sig)} ---`);
        if (h === "ign") continue;
        if (h === "dfl") {
          const act = SIGNALS[sigName(sig)]?.action ?? "term";
          if (act === "ign" || act === "cont") continue;
          if (act === "stop") {
            p.state = "T";
            if (p.parent) this.post(p.parent, 17);
            return true;
          }
          this.doExit(p, { signal: sig, core: act === "core" });
          return true;
        }
        // Handler: bloklangan syscall EINTR bilan uziladi (SA_RESTART bo'lsa qayta boshlanadi).
        const frame: Frame = { gen: h(this.sysFor(p), sig), sig };
        if (p.block && !p.restart.has(sig)) p.next = this.err(p, "EINTR");
        else if (p.block) {
          // SA_RESTART: handler'dan keyin syscall yana kutishda davom etadi.
          frame.block = p.block;
          frame.blockWhat = p.blockWhat;
        }
        p.block = undefined;
        p.blockWhat = undefined;
        p.state = "R";
        frame.saved = p.next;
        // Model errno'ni handler'dan keyin tiklaydi (C'da buni handler o'zi qilishi kerak: saved = errno; ... errno = saved).
        frame.errno = (p as Proc & { errno?: string }).errno;
        p.mask.add(sig);
        p.frames.push(frame);
        p.next = undefined;
      }
      return false;
    }
    private doExit(p: Proc, st: { code?: number; signal?: number; core?: boolean }) {
      for (const [fd, o] of p.fds) {
        this.closeOfd(o);
        p.fds.delete(fd);
      }
      p.exit = st;
      p.state = "Z";
      p.frames = [];
      p.block = undefined;
      this.log(p, st.signal !== undefined ? `+++ killed by ${sigName(st.signal)}${st.core ? " (core dumped)" : ""} +++` : `+++ exited with ${st.code} +++`);
      // Bolalar: o'z namespace'idagi init'ga o'tadi. Namespace init'i o'lsa, ichidagi hamma jarayon SIGKILL oladi.
      if (p === p.ns.init && p.ns !== this.nsRoot) {
        // zap_pid_ns_processes: namespace'dagi hamma jarayon SIGKILL oladi va init ularni yig'ib oladi (zombie qolmaydi).
        for (const q of [...this.procs.values()]) {
          if (q === p || !q.nsPids.has(p.ns)) continue;
          if (q.state !== "Z" && q.state !== "X") this.doExit(q, { signal: 9 });
          q.parent?.children.delete(q);
          q.state = "X";
          this.procs.delete(q.pid);
        }
      }
      const reaper = p.ns.init && p.ns.init !== p ? p.ns.init : this.nsRoot.init;
      for (const c of p.children) {
        c.parent = reaper;
        c.ppid = reaper?.pid ?? 0;
        reaper?.children.add(c);
        if (c.state === "Z" && reaper) this.post(reaper, 17);
      }
      p.children.clear();
      const par = p.parent;
      if (!par) {
        p.state = "X";
        return;
      }
      // SIGCHLD e'tiborsiz (SIG_IGN) bo'lsa, bola zombie bo'lmaydi (Linux, POSIX.1-2001).
      if (par.handlers.get(17) === "ign") {
        par.children.delete(p);
        p.state = "X";
        this.procs.delete(p.pid);
        return;
      }
      this.post(par, 17);
    }
    // ---- syscall'lar
    private call(p: Proc, req: SysReq): unknown {
      const a = req.args;
      const fsys = this.fsys;
      switch (req.op) {
        case "getpid":
          return this.localPid(p, p.ns);
        case "getppid":
          return p.parent ? this.localPid(p.parent, p.ns) : 0;
        case "getuid":
          return p.uid;
        case "yield":
          return 0;
        case "fork":
        case "clone": {
          const opts = (req.op === "clone" ? a[1] : {}) as { newpid?: boolean; name?: string };
          let ns = p.ns;
          if (opts?.newpid) ns = { id: ++this.nsCount, parent: p.ns, next: 1, level: p.ns.level + 1 };
          const c = this.create((req.op === "fork" ? (a[1] as string) : opts?.name) || p.name, p.argv, p, ns);
          if (opts?.newpid) ns.init = c;
          const prog = a[0] as Program;
          if (typeof prog !== "function") fail("Kernel", "fork(bola) - bola dasturi (generator funksiya) kerak");
          c.frames = [{ gen: prog(this.sysFor(c), c.argv) }];
          return this.localPid(c, p.ns);
        }
        case "exec": {
          const prog = a[0] as Program;
          const argv = (a[1] as string[]) ?? [];
          p.name = (a[2] as string) ?? prog.name ?? p.name;
          p.argv = argv;
          // exec: kod almashadi, PID va ochiq fd'lar qoladi (FD_CLOEXEC'dan tashqari); handler'lar default'ga qaytadi.
          for (const fd of p.cloexec) {
            const o = p.fds.get(fd);
            if (o) this.closeOfd(o);
            p.fds.delete(fd);
          }
          p.cloexec.clear();
          for (const [s, h] of p.handlers) if (typeof h === "function") p.handlers.delete(s);
          p.frames = [{ gen: prog(this.sysFor(p), argv) }];
          return 0;
        }
        case "exit":
          this.doExit(p, { code: ((a[0] as number) ?? 0) & 0xff });
          return undefined;
        case "wait":
        case "waitpid": {
          const want = req.op === "wait" ? -1 : (a[0] as number);
          const nohang = req.op === "waitpid" && (a[1] as { nohang?: boolean })?.nohang;
          const match = (c: Proc) => want === -1 || this.localPid(c, p.ns) === want;
          const kids = [...p.children].filter(match);
          if (!kids.length) return this.err(p, "ECHILD");
          const z = kids.find((c) => c.state === "Z");
          if (z) {
            p.children.delete(z);
            z.state = "X";
            this.procs.delete(z.pid);
            return { pid: this.localPid(z, p.ns), ...z.exit };
          }
          if (nohang) return 0;
          return this.blockOn(p, "wait", () => {
            const zz = [...p.children].filter(match).find((c) => c.state === "Z");
            if (!zz) return undefined;
            p.children.delete(zz);
            zz.state = "X";
            this.procs.delete(zz.pid);
            return { pid: this.localPid(zz, p.ns), ...zz.exit };
          });
        }
        case "kill": {
          const target = a[0] as number;
          const sig = sigNum(a[1] as string | number);
          const inNs = [...this.procs.values()].filter((q) => q.nsPids.has(p.ns) && q.state !== "X");
          const ts = target > 0 ? inNs.filter((q) => this.localPid(q, p.ns) === target) : target === 0 ? inNs.filter((q) => q.pgid === p.pgid) : inNs.filter((q) => q.pgid === -target);
          if (!ts.length) return this.err(p, "ESRCH");
          if (p.uid !== 0 && ts.some((q) => q.uid !== p.uid)) return this.err(p, "EPERM");
          // Ota namespace'dan kelgan SIGKILL/SIGSTOP namespace init'iga ham yetadi.
          for (const q of ts) if (sig) this.post(q, sig, q.ns !== p.ns);
          return 0;
        }
        case "raise":
          this.post(p, sigNum(a[0] as string | number));
          return 0;
        case "signal": {
          const sig = sigNum(a[0] as string | number);
          if (sig === 9 || sig === 19) return this.err(p, "EINVAL");
          const old = p.handlers.get(sig) ?? "dfl";
          p.handlers.set(sig, a[1] as Handler);
          if ((a[2] as { restart?: boolean })?.restart) p.restart.add(sig);
          else p.restart.delete(sig);
          return typeof old === "function" ? "handler" : old;
        }
        case "sigprocmask": {
          const how = a[0] as "block" | "unblock" | "set";
          const sigs = ((a[1] as (string | number)[]) ?? []).map(sigNum);
          if (how === "set") p.mask.clear();
          for (const s of sigs) how === "unblock" ? p.mask.delete(s) : p.mask.add(s);
          return 0;
        }
        case "pause":
          return this.blockOn(p, "pause", () => undefined);
        case "sleep": {
          const until = this.clock + (a[0] as number);
          p.wakeAt = until;
          return this.blockOn(p, `sleep ${a[0]}`, () => (this.clock >= until ? 0 : undefined));
        }
        case "pipe": {
          const pipe: Pipe = { id: ++this.pipes, buf: "", cap: this.pipeSize, readers: 1, writers: 1 };
          const r = this.lowestFd(p);
          p.fds.set(r, { kind: "pipe-r", pipe, offset: 0, flags: "r", refs: 1 });
          const w = this.lowestFd(p);
          p.fds.set(w, { kind: "pipe-w", pipe, offset: 0, flags: "w", refs: 1 });
          return [r, w];
        }
        case "close": {
          const o = p.fds.get(a[0] as number);
          if (!o) return this.err(p, "EBADF");
          this.closeOfd(o);
          p.fds.delete(a[0] as number);
          return 0;
        }
        case "dup":
        case "dup2": {
          const o = p.fds.get(a[0] as number);
          if (!o) return this.err(p, "EBADF");
          const to = req.op === "dup" ? this.lowestFd(p) : (a[1] as number);
          if (to === a[0]) return to;
          const old = p.fds.get(to);
          if (old) this.closeOfd(old);
          o.refs++;
          if (o.kind === "pipe-r") o.pipe!.readers++;
          if (o.kind === "pipe-w") o.pipe!.writers++;
          p.fds.set(to, o);
          p.cloexec.delete(to);
          return to;
        }
        case "read": {
          const o = p.fds.get(a[0] as number);
          const n = (a[1] as number) ?? 65536;
          if (!o || !o.flags.includes("r")) return this.err(p, "EBADF");
          if (o.kind === "tty") return "";
          if (o.kind === "file") {
            const text = fsys!.readIno(o.ino!);
            const out = text.slice(o.offset, o.offset + n);
            o.offset += out.length;
            return out;
          }
          const pipe = o.pipe!;
          const take = () => {
            if (pipe.buf.length) {
              const out = pipe.buf.slice(0, n);
              pipe.buf = pipe.buf.slice(out.length);
              return out;
            }
            // Yozuvchi qolmagan bo'sh pipe - EOF (0 bayt).
            return pipe.writers === 0 ? "" : undefined;
          };
          const v = take();
          return v !== undefined ? v : this.blockOn(p, `read pipe:[${pipe.id}]`, take);
        }
        case "write": {
          const o = p.fds.get(a[0] as number);
          const data = String(a[1] ?? "");
          if (!o || !o.flags.includes("w")) return this.err(p, "EBADF");
          if (o.kind === "tty") {
            this.tty(data);
            return data.length;
          }
          if (o.kind === "file") {
            const cur = fsys!.readIno(o.ino!);
            const at = o.flags.includes("a") ? cur.length : o.offset;
            const text = cur.slice(0, at).padEnd(at, "\u0000") + data + cur.slice(at + data.length);
            try {
              fsys!.writeIno(o.ino!, text);
            } catch (e) {
              if (e instanceof FsError) return this.err(p, e.code);
              throw e;
            }
            o.offset = at + data.length;
            return data.length;
          }
          const pipe = o.pipe!;
          let left = data;
          const put = () => {
            if (pipe.readers === 0) {
              this.post(p, 13);
              return this.err(p, "EPIPE");
            }
            const room = pipe.cap - pipe.buf.length;
            if (room <= 0) return undefined;
            pipe.buf += left.slice(0, room);
            left = left.slice(room);
            return left.length ? undefined : data.length;
          };
          const v = put();
          return v !== undefined ? v : this.blockOn(p, `write pipe:[${pipe.id}] (to'la)`, put);
        }
        case "open": {
          if (!fsys) fail("Kernel", "open uchun new os.Kernel({ fs }) bilan fayl tizimi bering");
          const path = a[0] as string;
          const flags = (a[1] as string) ?? "r";
          const o2 = a[2] as { cloexec?: boolean; mode?: number } | undefined;
          const prevCred = fsys!.cred;
          fsys!.as({ uid: p.uid, gid: p.uid });
          try {
            if (flags.includes("w") || flags.includes("a")) {
              let exists = true;
              try {
                fsys!.resolve(path);
              } catch {
                exists = false;
              }
              if (!exists) fsys!.writeFile(path, "", { mode: o2?.mode ?? 0o666 });
              else if (!fsys!.access(path, "w")) return this.err(p, "EACCES");
              if (flags.includes("w") && !flags.includes("a") && !flags.includes("r")) fsys!.writeFile(path, "");
            } else {
              fsys!.resolve(path);
              if (!fsys!.access(path, "r")) return this.err(p, "EACCES");
            }
          } catch (e) {
            if (e instanceof FsError) return this.err(p, e.code);
            throw e;
          } finally {
            fsys!.as(prevCred);
          }
          const node = fsys!.resolve(path);
          if (node.type === "dir" && flags !== "r") return this.err(p, "EISDIR");
          const fd = this.lowestFd(p);
          const ino = node.ino;
          fsys!.hold(ino);
          p.fds.set(fd, { kind: "file", path, ino, offset: 0, flags: flags.includes("r") || flags === "r" ? (flags.includes("w") || flags.includes("a") ? "rw" + (flags.includes("a") ? "a" : "") : "r") : "w" + (flags.includes("a") ? "a" : ""), refs: 1 });
          if (o2?.cloexec) p.cloexec.add(fd);
          return fd;
        }
        case "lseek": {
          const o = p.fds.get(a[0] as number);
          if (!o) return this.err(p, "EBADF");
          if (o.kind !== "file") return this.err(p, "ESPIPE");
          o.offset = a[1] as number;
          return o.offset;
        }
        case "unlink":
          try {
            fsys!.unlink(a[0] as string);
            return 0;
          } catch (e) {
            if (e instanceof FsError) return this.err(p, e.code);
            throw e;
          }
        case "setsid":
          if (p.pgid === p.pid) return this.err(p, "EPERM");
          p.sid = p.pid;
          p.pgid = p.pid;
          return this.localPid(p, p.ns);
        case "setpgid": {
          const who = (a[0] as number) || this.localPid(p, p.ns);
          const q = [...this.procs.values()].find((x) => this.localPid(x, p.ns) === who);
          if (!q) return this.err(p, "ESRCH");
          const g = (a[1] as number) || who;
          const gq = [...this.procs.values()].find((x) => this.localPid(x, p.ns) === g);
          q.pgid = gq ? gq.pid : q.pid;
          return 0;
        }
        case "getpgid": {
          const who = (a[0] as number) || this.localPid(p, p.ns);
          const q = [...this.procs.values()].find((x) => this.localPid(x, p.ns) === who);
          const g = q && this.procs.get(q.pgid);
          return q ? (g ? this.localPid(g, p.ns) : q.pgid) : this.err(p, "ESRCH");
        }
        case "getsid": {
          const s = this.procs.get(p.sid);
          return s ? this.localPid(s, p.ns) : p.sid;
        }
        default:
          return fail("Kernel", `noma'lum syscall ${req.op}`);
      }
    }
    private blockOn(p: Proc, what: string, check: () => unknown) {
      p.state = "S";
      p.block = check;
      p.blockWhat = what;
      return BLOCKED;
    }
    /** Bitta jarayonni bir qadam (bitta syscall) oldinga suradi. */
    private step(p: Proc) {
      if (this.deliver(p)) return;
      if (p.state !== "R") return;
      const f = p.frames[p.frames.length - 1];
      if (!f) return;
      let r: IteratorResult<SysReq, unknown>;
      try {
        r = f.gen.next(p.next);
      } catch (e) {
        this.log(p, `xato: ${(e as Error).message}`);
        this.doExit(p, { signal: 11, core: true });
        return;
      }
      p.utime++;
      if (r.done) {
        if (f.sig !== undefined) {
          // Handler tugadi (sigreturn): asosiy kod to'xtagan joyidan davom etadi.
          p.frames.pop();
          p.mask.delete(f.sig);
          p.next = f.saved;
          (p as Proc & { errno?: string }).errno = f.errno;
          if (f.block) {
            p.block = f.block;
            p.blockWhat = f.blockWhat;
            p.state = "S";
          }
          return;
        }
        this.doExit(p, { code: typeof r.value === "number" ? r.value : 0 });
        return;
      }
      const req = r.value;
      if (!req || typeof req.op !== "string") fail("Kernel", `yield faqat sys.* chaqiruvini qaytarishi kerak (qaytdi: ${JSON.stringify(req)})`);
      (p as Proc & { errno?: string }).errno = undefined;
      const res = this.call(p, req);
      if (res === BLOCKED) {
        p.blockOp = req.op;
        this.log(p, `${req.op}(${this.fmtArgs(req.args)}) <bloklandi: ${p.blockWhat}>`);
        return;
      }
      if (req.op !== "exit") this.log(p, `${req.op}(${this.fmtArgs(req.args)}) = ${this.fmtRes(p, res)}`);
      p.next = res;
    }
    private fmtRes(p: Proc, r: unknown) {
      if (r === -1 && (p as Proc & { errno?: string }).errno) return `-1 ${(p as Proc & { errno?: string }).errno}`;
      return typeof r === "string" ? JSON.stringify(r.length > 32 ? r.slice(0, 32) + "..." : r) : JSON.stringify(r);
    }
    /** Hamma jarayon tugaguncha yoki hech kim oldinga siljiy olmaguncha ishlaydi (round robin, har navbatda bitta syscall). */
    run(o: { maxSteps?: number } = {}) {
      const max = o.maxSteps ?? 100000;
      for (;;) {
        let progressed = false;
        for (const p of [...this.procs.values()]) {
          if (p.state === "S" && p.block) {
            const v = p.block();
            if (v !== undefined) {
              p.block = undefined;
              p.blockWhat = undefined;
              p.state = "R";
              p.next = v;
              p.wakeAt = undefined;
              progressed = true;
              this.log(p, `<... ${p.blockOp} resumed> = ${this.fmtRes(p, v)}`);
            }
          }
          // To'xtagan jarayon faqat SIGKILL bo'lsa qadam oladi (boshqa signallar SIGCONT'gacha kutadi).
          if ((p.state === "R" && p.frames.length) || (p.pending.length && (p.state !== "T" || p.pending.includes(9)))) {
            const before = p.state + p.frames.length + p.pending.length;
            this.step(p);
            if (++this.steps >= max) return this.report("maxSteps");
            if (before !== p.state + p.frames.length + p.pending.length || p.state === "R") progressed = true;
          }
        }
        if (progressed) continue;
        // Hech kim yura olmaydi: uxlayotganlar bo'lsa, vaqtni eng yaqin uyg'onishgacha suramiz.
        const sleepers = [...this.procs.values()].filter((p) => p.state === "S" && p.wakeAt !== undefined);
        if (sleepers.length) {
          this.clock = Math.min(...sleepers.map((p) => p.wakeAt!));
          continue;
        }
        return this.report("idle");
      }
    }
    private report(why: string) {
      // Oxirgi qatorda \n bo'lmasa ham terminal chiqishi ko'rinsin.
      if (this.line) {
        console.log(this.line);
        this.line = "";
      }
      const stuck = [...this.procs.values()].filter((p) => p.state === "S" && p.blockWhat !== "pause" && p !== this.nsRoot.init);
      return { reason: why, steps: this.steps, blocked: stuck.map((p) => `${p.pid} ${p.name}: ${p.blockWhat}`) };
    }
    /** Tashqaridan signal yuborish (masalan terminaldan Ctrl+C yoki `kill`). */
    kill(pid: number, sig: string | number) {
      const p = this.procs.get(pid);
      if (!p) fail("Kernel.kill", `PID ${pid} yo'q`);
      this.post(p!, sigNum(sig), true);
    }
    /** ps -eo pid,ppid,pgid,sid,stat,cmd (root namespace ko'rinishi yoki berilgan jarayon namespace'idan). */
    ps(o: { from?: number } = {}) {
      const viewer = o.from !== undefined ? this.procs.get(o.from) : undefined;
      const ns = viewer?.ns ?? this.nsRoot;
      const rows = [...this.procs.values()].filter((p) => p.state !== "X" && p.nsPids.has(ns)).map((p) => ({
        PID: this.localPid(p, ns), PPID: p.parent && p.parent.nsPids.has(ns) ? this.localPid(p.parent, ns) : 0,
        PGID: this.procs.get(p.pgid)?.nsPids.get(ns) ?? p.pgid, SID: this.procs.get(p.sid)?.nsPids.get(ns) ?? p.sid,
        STAT: p.state + (p.sid === p.pid ? "s" : ""), WCHAN: p.state === "S" ? p.blockWhat : "", CMD: p.state === "Z" ? `[${p.name}] <defunct>` : [p.name, ...p.argv].join(" "),
      }));
      table(rows);
    }
    /** pstree: ota-bola daraxti. */
    tree() {
      const lines: string[] = [];
      const walk = (p: Proc, ind: string) => {
        lines.push(`${ind}${p.name}(${p.pid})${p.state === "Z" ? " <defunct>" : ""}`);
        for (const c of [...p.children].sort((x, y) => x.pid - y.pid)) if (c.state !== "X") walk(c, ind + "  ");
      };
      const roots = [...this.procs.values()].filter((p) => !p.parent && p.state !== "X");
      for (const r of roots) walk(r, "");
      console.log(lines.join("\n"));
    }
    /** /proc/<pid>/fd: ochiq fd'lar va ular nimaga ko'rsatadi. */
    fds(pid: number) {
      const p = this.procs.get(pid) ?? fail("Kernel.fds", `PID ${pid} yo'q`);
      return [...p.fds.entries()].sort((a, b) => a[0] - b[0]).map(([fd, o]) => ({
        fd, target: o.kind === "tty" ? "/dev/pts/0" : o.kind === "file" ? o.path : `pipe:[${o.pipe!.id}]`, mode: o.flags, offset: o.kind === "file" ? o.offset : undefined,
      }));
    }
    /** Jarayon holati: zombie'lar, exit status, signal maskasi. */
    status(pid: number) {
      const p = this.procs.get(pid) ?? fail("Kernel.status", `PID ${pid} yo'q`);
      return { pid: p.pid, name: p.name, state: p.state, ppid: p.ppid, exit: p.exit, pending: p.pending.map(sigName), blocked: [...p.mask].map(sigName), syscalls: p.utime };
    }
  }
  const BLOCKED = Symbol("blocked");

  // ---------------------------------------------------------------- Namunalar: shu kurs muhitida (Linux 6.18, x86-64) olingan haqiqiy ma'lumotlar
  // salom: `as` + `ld` bilan yig'ilgan statik ELF (write + exit). 9080 bayt; nol bo'laklar tashlab saqlangan.
  const SAMPLE_ELF = { size: 9080, chunks: [[0, "7f454c4602010100000000000000000002003e0001000000001040000000000040000000000000007821000000000000000000004000380004004000080007000100000004000000000000000000000000004000000000000000400000000000200100000000000020010000000000000010000000000000010000000500000000100000000000000010400000000000001040000000000021000000000000002100000000000000001000000000000001000000040000000020000000000000002040000000000000204000000000000d000000000000000d00000000000000001000000000000001000000060000000d200000000000000d304000000000000d3040000000000008000000000000004b000000000000000010"], [4096, "b801000000bf01000000488d35ef0f0000ba0d0000000f05b83c00000031ff0f05"], [8192, "73616c6f6d2c2064756e796f0a"], [8240, "010000000400f1ff"], [8264, "0900000000000200002040000000000000000000000000000d0000000000f1ff0d00000000000000000000000000000011000000000003000d3040000000000000000000000000001900000000000400153040000000000000000000000000002200000010000100001040000000000000000000000000001d00000010000400153040000000000000000000000000002900000010000300153040000000000000000000000000003000000010000400583040000000000000000000000000000073616c6f6d2e6f006d7367006c656e00636f756e74657200627566005f5f6273735f7374617274005f6564617461005f656e6400002e73796d746162002e737472746162002e7368737472746162002e74657874002e726f64617461002e64617461002e627373"], [8632, "1b00000001000000060000000000000000104000000000000010000000000000210000000000000000000000000000000100000000000000000000000000000021000000010000000200000000000000002040000000000000200000000000000d00000000000000000000000000000001000000000000000000000000000000290000000100000003000000000000000d304000000000000d2000000000000008000000000000000000000000000000010000000000000000000000000000002f0000000800000003000000000000001530400000000000152000000000000043000000000000000000000000000000010000000000000000000000000000000100000002"], [8912, "1820000000000000f0000000000000000600000006000000080000000000000018000000000000000900000003"], [8976, "082100000000000035000000000000000000000000000000010000000000000000000000000000001100000003"], [9040, "3d210000000000003400000000000000000000000000000001000000000000000000000000000000"]] as [number, string][] };
  const sampleElf = () => {
    const b = new Uint8Array(SAMPLE_ELF.size);
    for (const [off, h] of SAMPLE_ELF.chunks) b.set(hex(h), off);
    return b;
  };
  // `sleep 300` jarayonining /proc/<pid>/status, maps, stat fayllari va /proc/meminfo, /proc/loadavg.
  const SAMPLE_PROC = {
    status: "Name:\tsleep\nUmask:\t0022\nState:\tS (sleeping)\nTgid:\t4360\nNgid:\t0\nPid:\t4360\nPPid:\t4359\nTracerPid:\t0\nUid:\t0\t0\t0\t0\nGid:\t0\t0\t0\t0\nFDSize:\t64\nGroups:\t \nNStgid:\t4360\nNSpid:\t4360\nNSpgid:\t4360\nNSsid:\t4359\nKthread:\t0\nVmPeak:\t    2724 kB\nVmSize:\t    2724 kB\nVmLck:\t       0 kB\nVmPin:\t       0 kB\nVmHWM:\t    1744 kB\nVmRSS:\t    1744 kB\nRssAnon:\t     116 kB\nRssFile:\t    1628 kB\nRssShmem:\t       0 kB\nVmData:\t     224 kB\nVmStk:\t     148 kB\nVmExe:\t      16 kB\nVmLib:\t    1752 kB\nVmPTE:\t      44 kB\nVmSwap:\t       0 kB\nHugetlbPages:\t       0 kB\nCoreDumping:\t0\nTHP_enabled:\t1\nuntag_mask:\t0xffffffffffffffff\nThreads:\t1\nSigQ:\t0/64259\nSigPnd:\t0000000000000000\nShdPnd:\t0000000000000000\nSigBlk:\t0000000000000000\nSigIgn:\t0000000000000000\nSigCgt:\t0000000000000000\nCapInh:\t0000000000000000\nCapPrm:\t000001fffeffffff\nCapEff:\t000001fffeffffff\nCapBnd:\t000001fffeffffff\nCapAmb:\t0000000000000000\nNoNewPrivs:\t0\nSeccomp:\t0\nSeccomp_filters:\t0\nSpeculation_Store_Bypass:\tthread vulnerable\nSpeculationIndirectBranch:\tconditional enabled\nCpus_allowed:\tf\nCpus_allowed_list:\t0-3\nMems_allowed:\t00000000,00000000,00000000,00000000,00000000,00000000,00000000,00000000,00000000,00000000,00000000,00000000,00000000,00000000,00000000,00000000,00000000,00000000,00000000,00000000,00000000,00000000,00000000,00000000,00000000,00000000,00000000,00000000,00000000,00000000,00000000,00000001\nMems_allowed_list:\t0\nvoluntary_ctxt_switches:\t1\nnonvoluntary_ctxt_switches:\t0\n",
    maps: "55dc0da11000-55dc0da13000 r--p 00000000 fe:00 877                        /usr/bin/sleep\n55dc0da13000-55dc0da17000 r-xp 00002000 fe:00 877                        /usr/bin/sleep\n55dc0da17000-55dc0da18000 r--p 00006000 fe:00 877                        /usr/bin/sleep\n55dc0da18000-55dc0da19000 r--p 00007000 fe:00 877                        /usr/bin/sleep\n55dc0da19000-55dc0da1a000 rw-p 00008000 fe:00 877                        /usr/bin/sleep\n55dc3607b000-55dc3609c000 rw-p 00000000 00:00 0                          [heap]\n7f0f6a800000-7f0f6a828000 r--p 00000000 fe:00 44                         /usr/lib/x86_64-linux-gnu/libc.so.6\n7f0f6a828000-7f0f6a9b1000 r-xp 00028000 fe:00 44                         /usr/lib/x86_64-linux-gnu/libc.so.6\n7f0f6a9b1000-7f0f6aa00000 r--p 001b1000 fe:00 44                         /usr/lib/x86_64-linux-gnu/libc.so.6\n7f0f6aa00000-7f0f6aa04000 r--p 001ff000 fe:00 44                         /usr/lib/x86_64-linux-gnu/libc.so.6\n7f0f6aa04000-7f0f6aa06000 rw-p 00203000 fe:00 44                         /usr/lib/x86_64-linux-gnu/libc.so.6\n7f0f6aa06000-7f0f6aa13000 rw-p 00000000 00:00 0 \n7f0f6ab30000-7f0f6ab33000 rw-p 00000000 00:00 0 \n7f0f6ab3e000-7f0f6ab40000 rw-p 00000000 00:00 0 \n7f0f6ab40000-7f0f6ab44000 r--p 00000000 00:00 0                          [vvar]\n7f0f6ab44000-7f0f6ab46000 r--p 00000000 00:00 0                          [vvar_vclock]\n7f0f6ab46000-7f0f6ab48000 r-xp 00000000 00:00 0                          [vdso]\n7f0f6ab48000-7f0f6ab49000 r--p 00000000 fe:00 42                         /usr/lib/x86_64-linux-gnu/ld-linux-x86-64.so.2\n7f0f6ab49000-7f0f6ab74000 r-xp 00001000 fe:00 42                         /usr/lib/x86_64-linux-gnu/ld-linux-x86-64.so.2\n7f0f6ab74000-7f0f6ab7e000 r--p 0002c000 fe:00 42                         /usr/lib/x86_64-linux-gnu/ld-linux-x86-64.so.2\n7f0f6ab7e000-7f0f6ab80000 r--p 00036000 fe:00 42                         /usr/lib/x86_64-linux-gnu/ld-linux-x86-64.so.2\n7f0f6ab80000-7f0f6ab82000 rw-p 00038000 fe:00 42                         /usr/lib/x86_64-linux-gnu/ld-linux-x86-64.so.2\n7ffc17e8e000-7ffc17eb3000 rw-p 00000000 00:00 0                          [stack]\nffffffffff600000-ffffffffff601000 --xp 00000000 00:00 0                  [vsyscall]\n",
    stat: "4360 (sleep) S 4359 4360 4359 0 -1 4194304 139 0 0 0 0 0 0 0 20 0 1 0 122279 2789376 377 18446744073709551615 94403609833472 94403609847473 140720709749376 0 0 0 0 0 0 1 0 0 17 2 0 0 0 0 0 94403609856976 94403609858200 94404287639552 140720709757836 140720709757846 140720709757846 140720709775337 0\n",
    meminfo: "MemTotal:       16473192 kB\nMemFree:        11497140 kB\nMemAvailable:   14824824 kB\nBuffers:          143500 kB\nCached:          3200236 kB\nSwapCached:            0 kB\nActive:           380328 kB\nInactive:        4122804 kB\nActive(anon):        384 kB\nInactive(anon):  1175692 kB\nActive(file):     379944 kB\nInactive(file):  2947112 kB\nUnevictable:       18280 kB\nMlocked:           13360 kB\nSwapTotal:             0 kB\nSwapFree:              0 kB\nZswap:                 0 kB\nZswapped:              0 kB\nDirty:               444 kB\nWriteback:             0 kB\nAnonPages:       1177812 kB\nMapped:           349784 kB\nShmem:             16684 kB\nKReclaimable:     308896 kB\nSlab:             353016 kB\nSReclaimable:     308896 kB\nSUnreclaim:        44120 kB\nKernelStack:        4320 kB\nPageTables:        20220 kB\nSecPageTables:         0 kB\nNFS_Unstable:          0 kB\nBounce:                0 kB\nWritebackTmp:          0 kB\nCommitLimit:     8236596 kB\nCommitted_AS:    1990740 kB\nVmallocTotal:   34359738367 kB\nVmallocUsed:        9040 kB\nVmallocChunk:          0 kB\nPercpu:             1104 kB\nAnonHugePages:      8192 kB\nShmemHugePages:        0 kB\nShmemPmdMapped:        0 kB\nFileHugePages:      2048 kB\nFilePmdMapped:         0 kB\nBalloon:               0 kB\nHugePages_Total:       0\nHugePages_Free:        0\nHugePages_Rsvd:        0\nHugePages_Surp:        0\nHugepagesize:       2048 kB\nHugetlb:               0 kB\nDirectMap4k:       20480 kB\nDirectMap2M:     2076672 kB\nDirectMap1G:    16777216 kB\n",
    loadavg: "0.02 0.03 0.01 1/267 4365\n",
  };

  // ---------------------------------------------------------------- threads: interleaving tadqiqotchisi (race, deadlock)
  // Har bir `yield t.op(...)` - bitta atomar qadam. explore() hamma mumkin bo'lgan almashinuvlarni (interleaving) sanab chiqadi.
  type TReq = { op: string; args: unknown[] };
  type TProg = (t: TOps, id: number) => Generator<TReq, unknown, Yielded>;
  const tOpsBuilder = () => {
    const mk = (op: string) => (...args: unknown[]): TReq => ({ op, args });
    const ops = ["load", "store", "add", "cas", "xchg", "lock", "trylock", "unlock", "wait", "signal", "broadcast", "semWait", "semPost", "yield", "print"] as const;
    return Object.fromEntries(ops.map((o) => [o, mk(o)])) as unknown as Record<(typeof ops)[number], (...a: Yielded[]) => TReq>;
  };
  type TOps = ReturnType<typeof tOpsBuilder>;
  type ThreadSpec = { shared?: Record<string, number>; sems?: Record<string, number>; threads: TProg[] };
  type ThState = {
    mem: Record<string, number>; owner: Record<string, number | undefined>; sems: Record<string, number>;
    cvs: Record<string, number[]>; out: string[]; trace: string[];
  };
  type TThread = { id: number; gen: Generator<TReq, unknown, Yielded>; req?: TReq; done: boolean; ret?: unknown; phase?: "cv" | "reacquire"; cvMutex?: string };
  const tDesc = (r: TReq) => `${r.op}(${r.args.map((a) => JSON.stringify(a)).join(", ")})`;
  const tRunOnce = (spec: ThreadSpec, choose: (runnable: number[], step: number) => number, o: { maxSteps?: number } = {}) => {
    const st: ThState = { mem: { ...(spec.shared ?? {}) }, owner: {}, sems: { ...(spec.sems ?? {}) }, cvs: {}, out: [], trace: [] };
    const ops = tOpsBuilder();
    const ths: TThread[] = spec.threads.map((f, id) => ({ id, gen: f(ops, id), done: false }));
    const advance = (t: TThread, v: unknown) => {
      const r = t.gen.next(v);
      if (r.done) {
        t.done = true;
        t.ret = r.value;
        t.req = undefined;
      } else {
        if (!r.value || typeof r.value.op !== "string") fail("threads", `yield faqat t.* amalini qaytarishi kerak (T${t.id})`);
        t.req = r.value;
      }
    };
    for (const t of ths) advance(t, undefined);
    const canRun = (t: TThread) => {
      if (t.done || !t.req) return false;
      if (t.phase === "cv") return false;
      const [a0] = t.req.args as [string];
      if (t.phase === "reacquire") return st.owner[t.cvMutex!] === undefined;
      if (t.req.op === "lock") return st.owner[a0] === undefined;
      if (t.req.op === "semWait") return (st.sems[a0] ?? 0) > 0;
      return true;
    };
    const schedule: number[] = [];
    const max = o.maxSteps ?? 1000;
    let truncated = true;
    for (let step = 0; step < max; step++) {
      const runnable = ths.filter(canRun).map((t) => t.id);
      if (!runnable.length) {
        truncated = false;
        break;
      }
      const id = choose(runnable, step);
      schedule.push(id);
      const t = ths[id];
      const r = t.req!;
      const a = r.args as Yielded[];
      let res: unknown;
      if (t.phase === "reacquire") {
        st.owner[t.cvMutex!] = t.id;
        st.trace.push(`T${id}: wait(${JSON.stringify(a[0])}) uyg'ondi, ${JSON.stringify(t.cvMutex)} qayta olindi`);
        t.phase = undefined;
        advance(t, 0);
        continue;
      }
      switch (r.op) {
        case "load": res = st.mem[a[0]] ?? 0; break;
        case "store": st.mem[a[0]] = a[1]; res = undefined; break;
        case "add": res = st.mem[a[0]] ?? 0; st.mem[a[0]] = (res as number) + (a[1] ?? 1); break;
        case "xchg": res = st.mem[a[0]] ?? 0; st.mem[a[0]] = a[1]; break;
        case "cas": {
          const cur = st.mem[a[0]] ?? 0;
          res = cur === a[1];
          if (res) st.mem[a[0]] = a[2];
          break;
        }
        case "lock": st.owner[a[0]] = id; break;
        case "trylock": res = st.owner[a[0]] === undefined; if (res) st.owner[a[0]] = id; break;
        case "unlock":
          if (st.owner[a[0]] !== id) fail("threads", `T${id} o'ziga tegishli bo'lmagan ${a[0]} mutexni bo'shatmoqda`);
          st.owner[a[0]] = undefined;
          break;
        case "wait": {
          // pthread_cond_wait(cv, m): m ni atomar bo'shatib, signal kutadi; uyg'ongach m ni qayta oladi.
          if (st.owner[a[1]] !== id) fail("threads", `wait(${a[0]}, ${a[1]}): T${id} mutexni ushlamagan`);
          st.owner[a[1]] = undefined;
          (st.cvs[a[0]] ??= []).push(id);
          t.phase = "cv";
          t.cvMutex = a[1];
          st.trace.push(`T${id}: ${tDesc(r)} - uxladi`);
          continue;
        }
        case "signal":
        case "broadcast": {
          const q = st.cvs[a[0]] ?? [];
          const woke = r.op === "signal" ? q.splice(0, 1) : q.splice(0);
          for (const w of woke) ths[w].phase = "reacquire";
          res = woke.length;
          break;
        }
        case "semWait": st.sems[a[0]]--; break;
        case "semPost": st.sems[a[0]] = (st.sems[a[0]] ?? 0) + 1; break;
        case "yield": break;
        case "print": st.out.push(String(a[0])); break;
        default: fail("threads", `noma'lum amal ${r.op}`);
      }
      st.trace.push(`T${id}: ${tDesc(r)}${res !== undefined ? ` -> ${JSON.stringify(res)}` : ""}`);
      advance(t, res);
    }
    const stuck = ths.filter((t) => !t.done);
    // maxSteps tugab qolsa bu deadlock emas (masalan cheksiz spin): truncated deb belgilanadi.
    if (!stuck.length) truncated = false;
    const deadlock = stuck.length > 0 && !truncated;
    const waiting = stuck.map((t) => t.phase === "cv" ? `T${t.id}: ${tDesc(t.req!)} (signal kutmoqda)` : `T${t.id}: ${tDesc(t.req!)}${t.req!.op === "lock" ? ` (egasi T${st.owner[(t.req!.args as string[])[0]]})` : ""}`);
    return { final: st.mem, returns: ths.map((t) => t.ret), output: st.out, deadlock, truncated, waiting, schedule, trace: st.trace };
  };
  type TOutcome = ReturnType<typeof tRunOnce> & { count: number; key: string };
  const threads = {
    /** Bitta bajarilish. schedule - navbatdagi oqim raqamlari (tugasa, birinchi tayyor oqim); seed berilsa tasodifiy. */
    run(spec: ThreadSpec, o: { schedule?: number[]; seed?: number; maxSteps?: number } = {}) {
      const rnd = o.seed !== undefined ? prng(o.seed) : undefined;
      return tRunOnce(spec, (rs, i) => {
        const want = o.schedule?.[i];
        if (want !== undefined && rs.includes(want)) return want;
        return rnd ? rs[Math.floor(rnd() * rs.length)] : rs[0];
      }, o);
    },
    /** Hamma interleaving'ni sanaydi (stateless DFS, har yo'l boshidan qayta o'ynaladi). */
    explore(spec: ThreadSpec, o: { maxRuns?: number; maxSteps?: number } = {}) {
      const maxRuns = o.maxRuns ?? 20000;
      const stack: number[][] = [[]];
      const outcomes = new Map<string, TOutcome>();
      let runs = 0;
      let truncated = false;
      while (stack.length) {
        if (runs >= maxRuns) {
          truncated = true;
          break;
        }
        const prefix = stack.pop()!;
        const path: number[] = [];
        const res = tRunOnce(spec, (rs, i) => {
          let c: number;
          if (i < prefix.length) c = prefix[i];
          else {
            c = rs[0];
            for (const alt of rs.slice(1)) stack.push([...path, alt]);
          }
          path.push(c);
          return c;
        }, o);
        runs++;
        const key = JSON.stringify({ m: res.final, r: res.returns, d: res.deadlock, t: res.truncated });
        const prev = outcomes.get(key);
        if (prev) prev.count++;
        else outcomes.set(key, { ...res, count: 1, key });
      }
      const list = [...outcomes.values()];
      return {
        runs, truncated, outcomes: list,
        /** pred(final, natija) true bo'lgan birinchi natija (masalan race topish uchun). */
        find(pred: (final: Record<string, number>, o: TOutcome) => boolean) {
          return list.find((x) => !x.truncated && pred(x.final, x));
        },
        deadlocks: list.filter((x) => x.deadlock),
        /** maxSteps'da to'xtatilgan yo'llar (masalan cheksiz spin): final - oraliq holat, yakuniy natija emas. */
        cutoff: list.filter((x) => x.truncated),
        print() {
          table(list.map((x) => ({ natija: x.deadlock ? "DEADLOCK" : x.truncated ? `maxSteps: ${JSON.stringify(x.final)}` : JSON.stringify(x.final), qaytgan: JSON.stringify(x.returns), "nechta yo'l": x.count })));
          if (truncated) console.log(`(maxRuns=${maxRuns} ga yetdi, hamma yo'l ko'rilmadi)`);
        },
      };
    },
  };

  // ---------------------------------------------------------------- litmus: SC va x86-TSO xotira modellari
  type LOp = ["st", string, number] | ["ld", string, string] | ["fence"] | ["xchg", string, number, string];
  type LTest = { name?: string; init?: Record<string, number>; threads: LOp[][] };
  const litmusTests: Record<string, LTest> = {
    // Store buffering (Dekker): TSO'da r1=0, r2=0 mumkin.
    SB: { name: "SB", init: { x: 0, y: 0 }, threads: [[["st", "x", 1], ["ld", "y", "r1"]], [["st", "y", 1], ["ld", "x", "r2"]]] },
    "SB+mfence": { name: "SB+mfence", init: { x: 0, y: 0 }, threads: [[["st", "x", 1], ["fence"], ["ld", "y", "r1"]], [["st", "y", 1], ["fence"], ["ld", "x", "r2"]]] },
    // Message passing: data keyin flag. TSO'da r1=1, r2=0 mumkin emas (store'lar tartibi saqlanadi).
    MP: { name: "MP", init: { data: 0, flag: 0 }, threads: [[["st", "data", 42], ["st", "flag", 1]], [["ld", "flag", "r1"], ["ld", "data", "r2"]]] },
  };
  const litmus = {
    tests: litmusTests,
    /** model: "sc" - ketma-ket izchillik; "tso" - x86: har yadroda FIFO store buffer, o'z yozuvini buferdan o'qiydi. */
    run(test: LTest, model: "sc" | "tso" = "sc") {
      const n = test.threads.length;
      type S = { pc: number[]; buf: [string, number][][]; mem: Record<string, number>; regs: Record<string, number> };
      const start: S = { pc: Array(n).fill(0), buf: Array.from({ length: n }, () => []), mem: { ...(test.init ?? {}) }, regs: {} };
      const seen = new Set<string>();
      const finals = new Map<string, { regs: Record<string, number>; mem: Record<string, number> }>();
      const clone = (s: S): S => ({ pc: [...s.pc], buf: s.buf.map((b) => b.map((e) => [...e] as [string, number])), mem: { ...s.mem }, regs: { ...s.regs } });
      const dfs = (s: S) => {
        const k = JSON.stringify(s);
        if (seen.has(k)) return;
        seen.add(k);
        let moved = false;
        for (let i = 0; i < n; i++) {
          if (model === "tso" && s.buf[i].length) {
            const c = clone(s);
            const [v, val] = c.buf[i].shift()!;
            c.mem[v] = val;
            dfs(c);
            moved = true;
          }
          const op = test.threads[i][s.pc[i]];
          if (!op) continue;
          if ((op[0] === "fence" || op[0] === "xchg") && model === "tso" && s.buf[i].length) continue;
          const c = clone(s);
          c.pc[i]++;
          if (op[0] === "st") {
            if (model === "tso") c.buf[i].push([op[1], op[2]]);
            else c.mem[op[1]] = op[2];
          } else if (op[0] === "ld") {
            const own = [...c.buf[i]].reverse().find((e) => e[0] === op[1]);
            c.regs[`${i}:${op[2]}`] = own ? own[1] : c.mem[op[1]] ?? 0;
          } else if (op[0] === "xchg") {
            c.regs[`${i}:${op[3]}`] = c.mem[op[1]] ?? 0;
            c.mem[op[1]] = op[2];
          }
          dfs(c);
          moved = true;
        }
        if (!moved) {
          const regs = Object.fromEntries(Object.entries(s.regs).map(([k2, v]) => [k2.split(":")[1], v]).sort());
          finals.set(JSON.stringify(regs) + JSON.stringify(s.mem), { regs, mem: s.mem });
        }
      };
      dfs(start);
      const outcomes = [...finals.values()];
      return {
        test: test.name ?? "test", model, states: seen.size, outcomes,
        /** Shu natija (masalan { r1: 0, r2: 0 }) modelda mumkinmi? */
        allowed(regs: Record<string, number>) {
          return outcomes.some((x) => Object.entries(regs).every(([k2, v]) => x.regs[k2] === v));
        },
        print() {
          table(outcomes.map((x) => ({ ...x.regs })));
        },
      };
    },
  };

  // ---------------------------------------------------------------- elf: ELF64 fayl tahlilchisi (readelf -h -l -S -s ga o'xshash)
  const ELF_TYPE: Record<number, string> = { 0: "NONE", 1: "REL", 2: "EXEC", 3: "DYN", 4: "CORE" };
  const ELF_MACHINE: Record<number, string> = { 3: "x86", 0x28: "ARM", 0x3e: "x86-64", 0xb7: "AArch64", 0xf3: "RISC-V" };
  const PT: Record<number, string> = { 0: "NULL", 1: "LOAD", 2: "DYNAMIC", 3: "INTERP", 4: "NOTE", 5: "SHLIB", 6: "PHDR", 7: "TLS", 0x6474e550: "GNU_EH_FRAME", 0x6474e551: "GNU_STACK", 0x6474e552: "GNU_RELRO", 0x6474e553: "GNU_PROPERTY" };
  const SHT: Record<number, string> = { 0: "NULL", 1: "PROGBITS", 2: "SYMTAB", 3: "STRTAB", 4: "RELA", 5: "HASH", 6: "DYNAMIC", 7: "NOTE", 8: "NOBITS", 9: "REL", 11: "DYNSYM", 14: "INIT_ARRAY", 15: "FINI_ARRAY", 0x6ffffff6: "GNU_HASH", 0x6ffffffe: "VERNEED", 0x6fffffff: "VERSYM" };
  const STT: Record<number, string> = { 0: "NOTYPE", 1: "OBJECT", 2: "FUNC", 3: "SECTION", 4: "FILE", 6: "TLS" };
  const STB: Record<number, string> = { 0: "LOCAL", 1: "GLOBAL", 2: "WEAK" };
  const hx = (n: number | bigint, w = 0) => "0x" + n.toString(16).padStart(w, "0");
  const elf = {
    sample: sampleElf,
    parse(b: Uint8Array) {
      if (b[0] !== 0x7f || b[1] !== 0x45 || b[2] !== 0x4c || b[3] !== 0x46) fail("elf.parse", "ELF emas: birinchi 4 bayt 7f 45 4c 46 bo'lishi kerak");
      if (b[4] !== 2) fail("elf.parse", "faqat ELF64 (EI_CLASS=2) qo'llab-quvvatlanadi");
      if (b[5] !== 1) fail("elf.parse", "faqat little-endian (EI_DATA=1) qo'llab-quvvatlanadi");
      const at = (off: number) => new Reader(b, off, { little: true });
      const r = at(16);
      const header = {
        class: "ELF64", data: "little endian", osabi: b[7], type: "", machine: "", version: 0, entry: 0, phoff: 0, shoff: 0, flags: 0,
        ehsize: 0, phentsize: 0, phnum: 0, shentsize: 0, shnum: 0, shstrndx: 0,
      };
      const t = r.u16();
      header.type = ELF_TYPE[t] ?? hx(t);
      const m = r.u16();
      header.machine = ELF_MACHINE[m] ?? hx(m);
      header.version = r.u32();
      header.entry = r.u64n();
      header.phoff = r.u64n();
      header.shoff = r.u64n();
      header.flags = r.u32();
      header.ehsize = r.u16();
      header.phentsize = r.u16();
      header.phnum = r.u16();
      header.shentsize = r.u16();
      header.shnum = r.u16();
      header.shstrndx = r.u16();
      const segments = Array.from({ length: header.phnum }, (_, i) => {
        const p = at(header.phoff + i * header.phentsize);
        const type = p.u32();
        const fl = p.u32();
        return {
          type: PT[type] ?? hx(type), flags: `${fl & 4 ? "R" : " "}${fl & 2 ? "W" : " "}${fl & 1 ? "E" : " "}`,
          offset: p.u64n(), vaddr: p.u64n(), paddr: p.u64n(), filesz: p.u64n(), memsz: p.u64n(), align: p.u64n(),
        };
      });
      const raw = Array.from({ length: header.shnum }, (_, i) => {
        const s = at(header.shoff + i * header.shentsize);
        const nameOff = s.u32();
        const type = s.u32();
        const f = s.u64n();
        return { nameOff, type, flagsN: f, addr: s.u64n(), offset: s.u64n(), size: s.u64n(), link: s.u32(), info: s.u32(), align: s.u64n(), entsize: s.u64n() };
      });
      const cstr = (off: number) => {
        let e = off;
        while (e < b.length && b[e] !== 0) e++;
        return ascii(b.slice(off, e));
      };
      const strtab = raw[header.shstrndx];
      const sections = raw.map((s, i) => ({
        nr: i, name: strtab ? cstr(strtab.offset + s.nameOff) : "", type: SHT[s.type] ?? hx(s.type), addr: s.addr, offset: s.offset, size: s.size,
        flags: `${s.flagsN & 1 ? "W" : ""}${s.flagsN & 2 ? "A" : ""}${s.flagsN & 4 ? "X" : ""}`, link: s.link, info: s.info, align: s.align, entsize: s.entsize,
      }));
      const symbols: { num: number; value: number; size: number; type: string; bind: string; ndx: string; name: string }[] = [];
      raw.forEach((s, i) => {
        if (s.type !== 2 && s.type !== 11) return;
        const names = raw[s.link];
        for (let j = 0; j < s.size / 24; j++) {
          const y = at(s.offset + j * 24);
          const nm = y.u32();
          const info = y.u8();
          y.u8();
          const shndx = y.u16();
          symbols.push({
            num: j, value: y.u64n(), size: y.u64n(), type: STT[info & 15] ?? String(info & 15), bind: STB[info >> 4] ?? String(info >> 4),
            ndx: shndx === 0 ? "UND" : shndx === 0xfff1 ? "ABS" : shndx === 0xfff2 ? "COM" : String(shndx), name: cstr(names.offset + nm),
          });
        }
        void i;
      });
      // Qaysi section qaysi segmentga tushadi (readelf "Section to Segment mapping").
      const mapping = segments.map((g) => sections.filter((s) => s.addr && s.flags.includes("A") && s.addr >= g.vaddr && s.addr + (s.type === "NOBITS" ? 0 : s.size) <= g.vaddr + g.memsz && (s.size > 0 || s.addr < g.vaddr + g.memsz)).map((s) => s.name));
      const res = {
        header, segments, sections, symbols, mapping,
        printHeader() {
          table([
            { maydon: "Class", qiymat: header.class }, { maydon: "Data", qiymat: header.data }, { maydon: "Type", qiymat: header.type },
            { maydon: "Machine", qiymat: header.machine }, { maydon: "Entry", qiymat: hx(header.entry) },
            { maydon: "Program headers", qiymat: `${header.phnum} ta, ${header.phoff}-baytdan` }, { maydon: "Section headers", qiymat: `${header.shnum} ta, ${header.shoff}-baytdan` },
          ]);
        },
        printSegments() {
          table(segments.map((g, i) => ({ "#": i, Type: g.type, Offset: hx(g.offset), VirtAddr: hx(g.vaddr), FileSiz: hx(g.filesz), MemSiz: hx(g.memsz), Flags: g.flags, Align: hx(g.align), Sections: mapping[i].join(" ") })));
        },
        printSections() {
          table(sections.map((s) => ({ Nr: s.nr, Name: s.name, Type: s.type, Address: hx(s.addr, 16), Offset: hx(s.offset), Size: hx(s.size), Flags: s.flags })));
        },
        printSymbols() {
          table(symbols.map((s) => ({ Num: s.num, Value: hx(s.value, 16), Size: s.size, Type: s.type, Bind: s.bind, Ndx: s.ndx, Name: s.name })));
        },
        /** Section mazmuni baytlarda. */
        section(name: string) {
          const s = sections.find((x) => x.name === name) ?? fail("elf.section", `${name} topilmadi`);
          return s.type === "NOBITS" ? new Uint8Array(s.size) : b.slice(s.offset, s.offset + s.size);
        },
      };
      return res;
    },
  };

  // ---------------------------------------------------------------- proc: /proc fayllarini o'qish (format: man 5 proc)
  const STAT_FIELDS = [
    "pid", "comm", "state", "ppid", "pgrp", "session", "tty_nr", "tpgid", "flags", "minflt", "cminflt", "majflt", "cmajflt", "utime", "stime", "cutime", "cstime",
    "priority", "nice", "num_threads", "itrealvalue", "starttime", "vsize", "rss", "rsslim", "startcode", "endcode", "startstack", "kstkesp", "kstkeip", "signal",
    "blocked", "sigignore", "sigcatch", "wchan", "nswap", "cnswap", "exit_signal", "processor", "rt_priority", "policy", "delayacct_blkio_ticks", "guest_time",
    "cguest_time", "start_data", "end_data", "start_brk", "arg_start", "arg_end", "env_start", "env_end", "exit_code",
  ];
  const kvLines = (text: string) => text.split("\n").filter((l) => l.includes(":")).map((l) => {
    const i = l.indexOf(":");
    return [l.slice(0, i).trim(), l.slice(i + 1).trim()] as const;
  });
  const proc = {
    samples: SAMPLE_PROC,
    /** /proc/<pid>/status: "kB" bilan tugaganlar songa (kB) aylanadi. Bitmaska va maskalar (Sig*, Shd*, Cap*, Umask, *_allowed) hamda 0 bilan boshlanadigan qiymatlar matn bo'lib qoladi. */
    status(text: string) {
      const keepText = (k: string, v: string) => /^(Sig|Shd|Cap|Umask|Cpus_allowed|Mems_allowed)/.test(k) || /^-?0\d/.test(v);
      return Object.fromEntries(kvLines(text).map(([k, v]) => [k, keepText(k, v) ? v : /^\d+ kB$/.test(v) ? Number(v.split(" ")[0]) : /^-?\d+$/.test(v) ? Number(v) : v])) as Record<string, string | number>;
    },
    /** /proc/meminfo: hamma qiymat kB (HugePages_* - dona). */
    meminfo(text: string) {
      return Object.fromEntries(kvLines(text).map(([k, v]) => [k, Number(v.split(" ")[0])])) as Record<string, number>;
    },
    /** /proc/<pid>/maps: har qator - bitta VMA. */
    maps(text: string) {
      return text.trim().split("\n").map((l) => {
        const [range, perms, offset, dev, inode, ...rest] = l.trim().split(/\s+/);
        const [s, e] = range.split("-");
        const start = BigInt("0x" + s), end = BigInt("0x" + e);
        return { start: "0x" + s, end: "0x" + e, kB: Number((end - start) / BigInt(1024)), perms, offset: Number.parseInt(offset, 16), dev, inode: Number(inode), path: rest.join(" ") };
      });
    },
    /** /proc/<pid>/stat: maydonlar nomi bilan. comm qavs ichida va ichida bo'sh joy bo'lishi mumkin, shuning uchun oxirgi ")" bo'yicha bo'linadi. */
    stat(text: string) {
      const l = text.trim();
      const a = l.indexOf("("), z = l.lastIndexOf(")");
      const parts = [l.slice(0, a).trim(), l.slice(a + 1, z), ...l.slice(z + 2).split(" ")];
      // 2^53 dan katta qiymatlar (masalan rsslim = 2^64-1, "cheklovsiz") aniqligini yo'qotmasligi uchun matn bo'lib qoladi.
      return Object.fromEntries(parts.map((v, i) => [STAT_FIELDS[i] ?? `f${i + 1}`, i === 1 || i === 2 || !Number.isSafeInteger(Number(v)) ? v : Number(v)])) as Record<string, string | number>;
    },
    loadavg(text: string) {
      const [a, b2, c, rt, last] = text.trim().split(/\s+/);
      const [running, total] = rt.split("/").map(Number);
      return { load1: Number(a), load5: Number(b2), load15: Number(c), running, total, lastPid: Number(last) };
    },
  };

  // ---------------------------------------------------------------- caps: capability bitmaskalari (linux/capability.h)
  const CAP_NAMES = [
    "CAP_CHOWN", "CAP_DAC_OVERRIDE", "CAP_DAC_READ_SEARCH", "CAP_FOWNER", "CAP_FSETID", "CAP_KILL", "CAP_SETGID", "CAP_SETUID", "CAP_SETPCAP", "CAP_LINUX_IMMUTABLE",
    "CAP_NET_BIND_SERVICE", "CAP_NET_BROADCAST", "CAP_NET_ADMIN", "CAP_NET_RAW", "CAP_IPC_LOCK", "CAP_IPC_OWNER", "CAP_SYS_MODULE", "CAP_SYS_RAWIO", "CAP_SYS_CHROOT",
    "CAP_SYS_PTRACE", "CAP_SYS_PACCT", "CAP_SYS_ADMIN", "CAP_SYS_BOOT", "CAP_SYS_NICE", "CAP_SYS_RESOURCE", "CAP_SYS_TIME", "CAP_SYS_TTY_CONFIG", "CAP_MKNOD",
    "CAP_LEASE", "CAP_AUDIT_WRITE", "CAP_AUDIT_CONTROL", "CAP_SETFCAP", "CAP_MAC_OVERRIDE", "CAP_MAC_ADMIN", "CAP_SYSLOG", "CAP_WAKE_ALARM", "CAP_BLOCK_SUSPEND",
    "CAP_AUDIT_READ", "CAP_PERFMON", "CAP_BPF", "CAP_CHECKPOINT_RESTORE",
  ];
  const caps = {
    names: CAP_NAMES,
    number: (name: string) => {
      const i = CAP_NAMES.indexOf(name.toUpperCase().startsWith("CAP_") ? name.toUpperCase() : "CAP_" + name.toUpperCase());
      return i >= 0 ? i : fail("caps", `noma'lum capability ${name}`);
    },
    /** "000001fffeffffff" (CapEff) -> nomlar ro'yxati. */
    decode(hexStr: string) {
      const v = BigInt("0x" + hexStr.trim());
      return CAP_NAMES.filter((_, i) => (v >> BigInt(i)) & BigInt(1));
    },
    /** Nomlar -> 16 xonali hex (status fayldagi ko'rinish). */
    encode(names: string[]) {
      let v = BigInt(0);
      for (const n of names) v |= BigInt(1) << BigInt(caps.number(n));
      return v.toString(16).padStart(16, "0");
    },
    /** Hammasi minus berilganlar (masalan Docker default to'plamini tushunish uchun). */
    missing(hexStr: string) {
      const have = new Set(caps.decode(hexStr));
      return CAP_NAMES.filter((n) => !have.has(n));
    },
  };

  // ---------------------------------------------------------------- bpf: klassik BPF (cBPF) interpretatori va seccomp
  const B = {
    // sinf
    LD: 0x00, LDX: 0x01, ST: 0x02, STX: 0x03, ALU: 0x04, JMP: 0x05, RET: 0x06, MISC: 0x07,
    // o'lcham
    W: 0x00, H: 0x08, B: 0x10,
    // rejim
    IMM: 0x00, ABS: 0x20, IND: 0x40, MEM: 0x60, LEN: 0x80, MSH: 0xa0,
    // ALU/JMP amallari
    ADD: 0x00, SUB: 0x10, MUL: 0x20, DIV: 0x30, OR: 0x40, AND: 0x50, LSH: 0x60, RSH: 0x70, NEG: 0x80, MOD: 0x90, XOR: 0xa0,
    JA: 0x00, JEQ: 0x10, JGT: 0x20, JGE: 0x30, JSET: 0x40,
    K: 0x00, X: 0x08, A: 0x10, TAX: 0x00, TXA: 0x80,
  };
  type Insn = { code: number; jt: number; jf: number; k: number };
  const u32 = (x: number) => x >>> 0;
  const bpf = {
    ...B,
    /** BPF_STMT(code, k) */
    stmt: (code: number, k: number): Insn => ({ code, jt: 0, jf: 0, k: u32(k) }),
    /** BPF_JUMP(code, k, jt, jf) */
    jump: (code: number, k: number, jt: number, jf: number): Insn => ({ code, jt, jf, k: u32(k) }),
    /** tcpdump -d uslubidagi matn. */
    disasm(prog: Insn[]) {
      const lines = prog.map((ins, i) => {
        const c = ins.code, cls = c & 7, k = "#0x" + ins.k.toString(16);
        const sz = ({ 0: "", 8: "h", 16: "b" } as Record<number, string>)[c & 0x18];
        const mode = c & 0xe0;
        let s = "";
        if (cls === B.LD || cls === B.LDX) {
          const r = cls === B.LDX ? "ldx" : "ld";
          s = mode === B.ABS ? `${r}${sz} [${ins.k}]` : mode === B.IND ? `${r}${sz} [x + ${ins.k}]` : mode === B.MEM ? `${r} M[${ins.k}]` : mode === B.LEN ? `${r} #len` : mode === B.MSH ? `ldxb 4*([${ins.k}]&0xf)` : `${r} ${k}`;
        } else if (cls === B.ST || cls === B.STX) s = `${cls === B.ST ? "st" : "stx"} M[${ins.k}]`;
        else if (cls === B.ALU) {
          const op = ({ 0: "add", 16: "sub", 32: "mul", 48: "div", 64: "or", 80: "and", 96: "lsh", 112: "rsh", 128: "neg", 144: "mod", 160: "xor" } as Record<number, string>)[c & 0xf0];
          s = op === "neg" ? "neg" : `${op} ${c & B.X ? "x" : k}`;
        } else if (cls === B.JMP) {
          const op = ({ 0: "ja", 16: "jeq", 32: "jgt", 48: "jge", 64: "jset" } as Record<number, string>)[c & 0xf0];
          s = op === "ja" ? `ja ${i + 1 + ins.k}` : `${op} ${(c & B.X ? "x" : k).padEnd(16)} jt ${i + 1 + ins.jt}\tjf ${i + 1 + ins.jf}`;
        } else if (cls === B.RET) s = `ret ${c & 0x18 ? "a" : k}`;
        else s = c & B.TXA ? "txa" : "tax";
        const sp = s.indexOf(" ");
        const m = sp < 0 ? s : s.slice(0, sp);
        return `(${String(i).padStart(3, "0")}) ${m.padEnd(8)} ${sp < 0 ? "" : s.slice(sp + 1)}`.trimEnd();
      });
      console.log(lines.join("\n"));
    },
    /** Dasturni ma'lumot ustida bajaradi. little - so'z o'qish tartibi (seccomp: host tartibi, x86-64 da little). */
    run(prog: Insn[], data: Uint8Array, o: { little?: boolean; trace?: boolean } = {}) {
      if (prog.length === 0 || prog.length > 4096) fail("bpf.run", "dastur 1..4096 ko'rsatma bo'lishi kerak (BPF_MAXINSNS)");
      let A = 0, X = 0, pc = 0, steps = 0;
      const M = new Uint32Array(16);
      const trace: string[] = [];
      const load = (off: number, size: number) => {
        if (off < 0 || off + size > data.length) return undefined;
        const r = new Reader(data, off, { little: o.little ?? false });
        return size === 4 ? r.u32() : size === 2 ? r.u16() : r.u8();
      };
      for (;;) {
        if (pc >= prog.length) fail("bpf.run", "dastur ret siz tugadi");
        const ins = prog[pc];
        steps++;
        const c = ins.code, cls = c & 7, mode = c & 0xe0, size = ({ 0: 4, 8: 2, 16: 1 } as Record<number, number>)[c & 0x18];
        let next = pc + 1;
        if (cls === B.LD || cls === B.LDX) {
          let v: number | undefined;
          if (mode === B.IMM) v = ins.k;
          else if (mode === B.ABS) v = load(ins.k, size);
          else if (mode === B.IND) v = load(X + ins.k, size);
          else if (mode === B.MEM) v = M[ins.k];
          else if (mode === B.LEN) v = data.length;
          else if (mode === B.MSH) v = ((load(ins.k, 1) ?? 0) & 0xf) * 4;
          if (v === undefined) return { ret: 0, steps, trace, error: "chegaradan tashqari o'qish" };
          if (cls === B.LD) A = u32(v);
          else X = u32(v);
        } else if (cls === B.ST) M[ins.k] = A;
        else if (cls === B.STX) M[ins.k] = X;
        else if (cls === B.ALU) {
          const src = c & B.X ? X : ins.k;
          switch (c & 0xf0) {
            case B.ADD: A = u32(A + src); break;
            case B.SUB: A = u32(A - src); break;
            case B.MUL: A = u32(Math.imul(A, src)); break;
            case B.DIV: if (src === 0) return { ret: 0, steps, trace, error: "0 ga bo'lish" }; A = u32(Math.floor(A / src)); break;
            case B.MOD: if (src === 0) return { ret: 0, steps, trace, error: "0 ga bo'lish" }; A = u32(A % src); break;
            case B.OR: A = u32(A | src); break;
            case B.AND: A = u32(A & src); break;
            case B.XOR: A = u32(A ^ src); break;
            case B.LSH: A = u32(A << src); break;
            case B.RSH: A = A >>> src; break;
            case B.NEG: A = u32(-A); break;
          }
        } else if (cls === B.JMP) {
          const src = c & B.X ? X : ins.k;
          const op = c & 0xf0;
          if (op === B.JA) next = pc + 1 + ins.k;
          else {
            const t = op === B.JEQ ? A === src : op === B.JGT ? A > src : op === B.JGE ? A >= src : (A & src) !== 0;
            next = pc + 1 + (t ? ins.jt : ins.jf);
          }
        } else if (cls === B.RET) {
          const ret = u32(c & 0x18 ? A : ins.k);
          if (o.trace) trace.push(`(${String(pc).padStart(3, "0")}) ret ${hx(ret)}`);
          return { ret, steps, trace };
        } else if (cls === B.MISC) {
          if (c & B.TXA) A = X;
          else X = A;
        }
        if (o.trace) trace.push(`(${String(pc).padStart(3, "0")}) A=${hx(A)} X=${hx(X)}`);
        pc = next;
      }
    },
  };
  const SECCOMP_RET: Record<string, number> = {
    KILL_PROCESS: 0x80000000, KILL_THREAD: 0x00000000, TRAP: 0x00030000, ERRNO: 0x00050000, USER_NOTIF: 0x7fc00000, TRACE: 0x7ff00000, LOG: 0x7ffc0000, ALLOW: 0x7fff0000,
  };
  const AUDIT_ARCH: Record<string, number> = { x86_64: 0xc000003e, aarch64: 0xc00000b7, i386: 0x40000003 };
  const seccomp = {
    RET: SECCOMP_RET, ARCH: AUDIT_ARCH,
    /** struct seccomp_data { int nr; __u32 arch; __u64 instruction_pointer; __u64 args[6]; } - 64 bayt, host (little-endian) tartibi. */
    data(call: { nr?: number; name?: string; arch?: string; ip?: number; args?: number[] }) {
      const nr = call.nr ?? (call.name !== undefined ? SYSCALLS[call.name] ?? fail("seccomp.data", `noma'lum syscall ${call.name}`) : fail("seccomp.data", "nr yoki name kerak"));
      const w = new Writer({ little: true });
      w.u32(nr);
      w.u32(AUDIT_ARCH[call.arch ?? "x86_64"] ?? fail("seccomp.data", `noma'lum arch ${call.arch}`));
      const u64 = (v: number) => {
        const big = BigInt.asUintN(64, BigInt(v));
        w.u32(Number(big & BigInt(0xffffffff)));
        w.u32(Number(big >> BigInt(32)));
      };
      u64(call.ip ?? 0);
      for (let i = 0; i < 6; i++) u64(call.args?.[i] ?? 0);
      return w.toBytes();
    },
    /** Filtrni bitta syscall ustida bajaradi va harakatni nomi bilan qaytaradi. */
    run(prog: Insn[], call: { nr?: number; name?: string; arch?: string; args?: number[] }) {
      const res = bpf.run(prog, seccomp.data(call), { little: true });
      return { ...res, action: seccomp.action(res.ret) };
    },
    action(ret: number) {
      const full = (ret & 0xffff0000) >>> 0;
      const data = ret & 0xffff;
      const name = Object.entries(SECCOMP_RET).find(([, v]) => v === full)?.[0] ?? hx(full);
      return name === "ERRNO" ? `ERRNO(${ERRNO_NAMES[data] ?? data})` : data && name !== "ALLOW" ? `${name}(${data})` : name;
    },
    /** Odatiy allow-list filtr: arxitektura tekshiruvi, keyin ruxsat etilgan syscall'lar, qolgani - deflt. */
    allowList(names: string[], deflt: number = SECCOMP_RET.KILL_PROCESS, arch = "x86_64") {
      const nrs = names.map((n) => SYSCALLS[n] ?? fail("seccomp.allowList", `noma'lum syscall ${n}`));
      const p: Insn[] = [
        bpf.stmt(B.LD | B.W | B.ABS, 4), // A = arch
        bpf.jump(B.JMP | B.JEQ | B.K, AUDIT_ARCH[arch], 1, 0),
        bpf.stmt(B.RET | B.K, SECCOMP_RET.KILL_PROCESS),
        bpf.stmt(B.LD | B.W | B.ABS, 0), // A = nr
      ];
      nrs.forEach((nr, i) => p.push(bpf.jump(B.JMP | B.JEQ | B.K, nr, nrs.length - i, 0)));
      p.push(bpf.stmt(B.RET | B.K, deflt));
      p.push(bpf.stmt(B.RET | B.K, SECCOMP_RET.ALLOW));
      return p;
    },
  };

  return {
    // baytlar va chiqish (labkit)
    hex, toHex, ascii, fromAscii, concat, hexdump, Reader, Writer, table, plot, prng, human,
    // jadvallar
    syscalls: SYSCALLS, syscallName: (n: number) => SYSCALL_NAMES[n], signals: SIGNALS, signalName: sigName, signalNumber: sigNum,
    errno: ERRNO, errnoName: (n: number) => ERRNO_NAMES[n],
    // modellar
    sched, vm, mem, mm, fs, perm, Kernel, threads, litmus, elf, proc, caps, bpf, seccomp,
  };
})();
