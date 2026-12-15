-- EPUB: <span class="fn"> (lug'at izohi) -> pandoc izohi. Pandoc ularni bob oxiriga epub:type="footnote"
-- qilib yozadi: Kindle, Apple Books va boshqalar bosilganda oynachada ko'rsatadi.
function Span(el)
  if el.classes:includes("fn") then
    return pandoc.Note(pandoc.Plain(el.content))
  end
end
