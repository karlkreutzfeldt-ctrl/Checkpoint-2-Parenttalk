# Aktiviteter (Reserveret til Fase 2)

Denne mappe er reserveret til **Fase 2** af ParentTalk: fælles split-screen aktiviteter under videoopkaldet, f.eks.:

- Fælles tegnetavle med synkroniserede strøg
- Rolige, børnevenlige spil (f.eks. vendespil, billedbingo eller gæt-et-dyr)

## Arkitektur og integration

- **Realtidssynkronisering:** Aktiviteter synkroniseres via **LiveKit Data Channels** på den eksisterende opkaldsforbindelse (`canPublishData: true` er allerede aktiveret i token-udstedelsen fra Fase 1).
- **Split-screen layout:** `src/features/call/CallStage.tsx` er designet til at kunne udvides med et sidepanel til aktiviteter uden at ændre forbindelses- eller medie-logikken.
- **Fase 3 (Supabase):** Senere vil brugere, forælder/barn-roller, gemte familierum og adgangsstyring blive tilføjet med Supabase som separat modul uden at bryde opkalds- eller aktivitetsmodulerne.

> Bemærk: I Fase 1 indeholder denne mappe ingen mock-kode eller midlertidige funktioner.
