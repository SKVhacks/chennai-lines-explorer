<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep display-only corridors separate from operational timetable lines so unverified services cannot generate trains, arrivals, or journey suggestions.
- Keep Yellow Line visual section boundaries in a browser-safe display helper, separate from timetable logic, so map emphasis cannot imply scheduled service.
- Bundle sourced OSM Yellow Line ways and stop coordinates as static data; preserve their attribution and continuity so the frontend needs no live geometry API.
