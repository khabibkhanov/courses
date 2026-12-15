/** Bosh sahifa va to'q bloklar fonidagi Go dasturi (xray-hero.tsx, xr-code). */
export const XRAY_SOURCE = `package main

import (
	"fmt"
	"runtime"
	"sync"
)

type Reading struct {
	Sensor string
	Value  float64
}

func average(xs []Reading) float64 {
	var sum float64
	for _, r := range xs {
		sum += r.Value
	}
	return sum / float64(len(xs))
}

func main() {
	var wg sync.WaitGroup
	ch := make(chan Reading, 64)
	for i := range 4 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			ch <- Reading{Sensor: fmt.Sprint("t", i), Value: 21.5}
		}()
	}
	wg.Wait()
	close(ch)

	var xs []Reading
	for r := range ch {
		xs = append(xs, r)
	}
	fmt.Printf("%.1f %d\\n", average(xs), runtime.NumGoroutine())
}
`;
