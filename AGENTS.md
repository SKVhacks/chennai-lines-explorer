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

- Only stations and timings CMRL has published go in operational data (yellow-service.ts); the rest of a corridor stays display-only so unverified services cannot generate trains, arrivals, or journey suggestions.
- Keep Yellow Line visual section boundaries in a browser-safe display helper, separate from timetable logic, so map emphasis cannot imply scheduled service.
- Bundle sourced OSM Yellow Line ways and stop coordinates as static data; preserve their attribution and continuity so the frontend needs no live geometry API.
- Fares come from the generated CMRL fare chart (fares.generated.ts); distance slabs are only a fallback for pairs the chart lacks, so prices match the official source.
- Mark Yellow Line intermediate stop times as estimates in the UI; CMRL publishes only terminal times and headways.
- Keep sourced pedestrian skywalk geometry separate from train tracks; identify Vadapalani Yellow transfers in either direction without changing timetable or fare calculations.
- Gate the floating skywalk card using the ground distance across MapLibre's standard 100 CSS-pixel scale; keep the walking path and planner guidance independent of zoom to avoid hiding transfer information.
- Keep upcoming corridor geometry in a static display-only module, outside service line IDs, stations and timetables; a single settings gate controls it while operating lines remain unconditionally visible.
