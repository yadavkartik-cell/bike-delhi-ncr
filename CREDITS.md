# Credits, Asset Sources & Licenses — Bike Delhi NCR

> **Attribution Transparency**: **Part A** lists the real CC0 Poly Haven textures/HDRI, libraries, fonts, and open-data pipeline schemas **directly bundled or used** in **Bike Delhi NCR**. **Part B (Sections 1–16)** preserves the **complete upstream reference attribution catalog** from *Ride a bike through New York* (`https://bikenyc.netlify.app/`) and the *Gizmo Labs 3D City Blender Guide* (`https://gizmo-labs.com/guides/claude-code-blender-city/`).

## A. Directly Used & Bundled in Bike Delhi NCR

*Assets, CC0 PBR textures, HDRI lighting, libraries, fonts, and data pipelines actively bundled or executed inside Bike Delhi NCR.*  
**Status**: `Active in Build` · **Entries**: 16

| Source / Asset | Creator / Provider | License | Notes / Modifications |
|---|---|---|---|
| [Poly Haven — kloofendal 48d partly cloudy puresky (1K HDR)](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) | Greg Zaal & Jarod Guest | CC0 1.0 | Bundled in public/hdri/kloofendal_48d_puresky_1k.hdr for photorealistic PMREM sky reflections & IBL. |
| [Poly Haven — asphalt 02 (diff, nor_gl, rough)](https://polyhaven.com/a/asphalt_02) | Rob Tuytel | CC0 1.0 | Bundled & optimized in public/textures/asphalt_02_*.jpg; blended beneath Delhi painted yellow/black curbs & white dashed lane markings. |
| [Poly Haven — sandstone blocks 08 (diff, nor_gl, rough)](https://polyhaven.com/a/sandstone_blocks_08) | Rob Tuytel | CC0 1.0 | Bundled & optimized in public/textures/sandstone_blocks_08_*.jpg for India Gate, Red Fort, Qutub Minar, Humayun's Tomb & Lutyens' facades. |
| [Poly Haven — grey plaster 03 (diff, nor_gl)](https://polyhaven.com/a/grey_plaster_03) | Rob Tuytel | CC0 1.0 | Bundled & optimized in public/textures/grey_plaster_03_*.jpg for Connaught Place stucco, colonnades, concrete viaducts & terraces. |
| [Poly Haven — pavement 03 (diff, nor_gl)](https://polyhaven.com/a/pavement_03) | Poly Haven | CC0 1.0 | Bundled & optimized in public/textures/pavement_03_*.jpg for urban Delhi plaza & Kartavya Path stone ground. |
| [Poly Haven — red brick 03 (diff, nor_gl)](https://polyhaven.com/a/red_brick_03) | Rob Tuytel | CC0 1.0 | Bundled & optimized in public/textures/red_brick_03_*.jpg for Old Delhi masonry & Central Park radial walkways. |
| [Poly Haven — clay roof tiles 02 (diff, nor_gl)](https://polyhaven.com/a/clay_roof_tiles_02) | Amal Kumar | CC0 1.0 | Bundled & optimized in public/textures/clay_roof_tiles_02_*.jpg; powers Gizmo Labs–style terracotta pitched hip roofs across Old Delhi & residential zones. |
| [Poly Haven — grass medium 01 (nor_gl)](https://polyhaven.com/a/grass_medium_01) | Poly Haven | CC0 1.0 | Bundled & optimized in public/textures/grass_medium_01_nor.jpg; layers photographic grass micro-relief over sunlit mowing-striped lawns across Central Park, Kartavya Path, India Gate & Lodhi Garden. |
| [Three.js (r187 WebGPU / TSL / MRT)](https://threejs.org/) | Copyright © 2010–2026 three.js authors | MIT | Core rendering engine (`three@0.187.0`): WebGPURenderer, WebGL2 fallback, RenderPipeline, GTAONode, DenoiseNode, BloomNode, SMAANode, CSMShadowNode, SkyMesh, HDRLoader. |
| [Rapier3D WASM Physics (@dimforge/rapier3d-compat)](https://rapier.rs/) | Dimforge | Apache 2.0 | Installed dependency (`^0.14.0`): collision detection, raycasting, and rigid-body physics for cycling and buildings. |
| [earcut (3.0.1)](https://www.npmjs.com/package/earcut) | Copyright (c) 2026, Mapbox | ISC | Polygon triangulation with interior courtyard holes inside the Web Worker chunk builder. |
| [Lucide Icons (lucide)](https://lucide.dev/) | Lucide Contributors | ISC | Installed icon package (`^1.97.0`). |
| [Vite & TypeScript](https://vite.dev/) | Evan You / Microsoft | MIT / Apache 2.0 | Build bundler (`vite@8.4.5`) and static type checker (`typescript@7.1.2`). |
| [Google Fonts: Inter, Noto Sans Devanagari, Playfair Display](https://fonts.google.com/) | Rasmus Andersson, Google LLC, Claus Eggers Sørensen | OFL 1.1 | Loaded in index.html for crisp English & Devanagari HUD typography and bilingual road signage. |
| [OpenStreetMap & Overture Maps Pipeline Schema (release/2026-12-16.0)](https://overturemaps.org/) | Overture Maps Foundation, OpenStreetMap contributors, Microsoft | ODbL 1.0 | Referenced by `pipeline/extract_delhi.sql` and WGS84/ENU landmark anchoring at Connaught Place (`28.6315°N, 77.2167°E`). |
| [Bike Around NYC — Inspiration & Attribution Catalog](https://bikenyc.netlify.app/) | Bike Around NYC Creator | Reference Catalog | Architectural & visual reference inspiration. All 15 sections of upstream asset credits are preserved in full below for attribution transparency. |

## 1. The City (Maps, Buildings, Imagery & Data)

*Open map, terrain, imagery, transit, and building records. Reuse & Disclaimers: Map database derived from OSM and Overture Maps is offered under ODbL 1.0. Bike Delhi NCR is not affiliated with or endorsed by Lyft, NYC, MTA, or upstream agencies.*  
**Status**: `Reference Catalog` · **Entries**: 10

| Source / Asset | Creator / Provider | License | Notes / Modifications |
|---|---|---|---|
| [OpenStreetMap](https://www.openstreetmap.org/copyright) | OpenStreetMap contributors | ODbL 1.0 | Streets, buildings, parks, paths and street furniture, cut into tiles; widths, kerbs, heights and kinds of building worked out where the map has none; drawn as a map for the docks' boards, with the docks and bike lanes of the game's own map; shore, streets and houses of the opening's picture; where each tree stands and what kind it is; outlines of the lakes, for the view from afar. |
| [Overture Maps: buildings, infrastructure](https://overturemaps.org/) | Overture Maps Foundation, OpenStreetMap contributors, Microsoft | ODbL 1.0 | Building outlines, parts, heights and colours, merged with the street map. |
| [Overture Maps: places](https://overturemaps.org/) | Overture Maps Foundation, Meta, Foursquare Labs, Inc., AllThePlaces | CDLA Permissive 2.0 Apache 2.0 | Only the trade of each shop and where it stands; CC0 1.0 the names in the game are invented. |
| [NYC Open Data: kerbs, elevation points, tax lots, street tree census, ramps](https://opendata.cityofnewyork.us/) | City of New York | Open data | Kerb lines, ground heights, years, storeys and uses of buildings, trees by kind and size; the lie of the land in the opening's picture; where each tree stands and what kind it is, for the view from far off. |
| [Designation reports](https://www.nyc.gov/site/lpc/designations/designation-reports.page) | NYC Landmarks Preservation Commission | Public record | Facts about single buildings: year, storeys, materials. |
| [National Agriculture Imagery Program](https://naip-usdaonline.hub.arcgis.com/) | USDA Farm Service Agency | Public domain | One roof colour a building, read from aerial pictures; the city and its shores from the air, cut into sheets, with haze and deep shade taken out; split into brightness and hue; the game's own view of the city from above, as a picture. |
| [Shuttle Radar Topography Mission](https://www.usgs.gov/centers/eros) | USGS and NASA | Public domain | Height of the land on the far shores. |
| [Subway entrances](https://www.mta.info/developers) | Metropolitan Transportation Authority | MTA open data | Positions and station names; no marks. |
| [Bike share stations](https://ride.citibikenyc.com/data-sharing-policy) | Lyft Bikes and Scooters, LLC | Bikeshare data licence | Names, sizes and places of the docks, in a table of their own; some moved a little to stand clear. |
| [Sentinel-2 pictures of the land around the city](https://huggingface.co/datasets/catpereira/us-s2-alphaearth) | catpereira, contains modified Copernicus Sentinel data 2024– 2025 | CC BY 4.0 | Seen only in the videos. Put together, tone of the one with the detail of the other, water cut out. |

## 2. Skies

*Photographed equirectangular skies used to light the streets.*  
**Status**: `Reference Catalog` · **Entries**: 1

| Source / Asset | Creator / Provider | License | Notes / Modifications |
|---|---|---|---|
| [Poly Haven](https://polyhaven.com/) | Greg Zaal; Jarod Guest | CC0 1.0 | kiara 3 morning (Greg Zaal) and kloofendal 48d partly cloudy puresky (Greg Zaal & Jarod Guest). Cropped, resized and evened out. |

## 3. Surfaces (Textures & PBR Materials)

*Brick, stone, asphalt, plaster, bark and leaf PBR material libraries from real photographs.*  
**Status**: `Reference Catalog` · **Entries**: 3

| Source / Asset | Creator / Provider | License | Notes / Modifications |
|---|---|---|---|
| [ambientCG](https://ambientcg.com/) | Lennart Demes | CC0 1.0 | Asphalt015, Asphalt022, Asphalt023S, Asphalt030, Asphalt031, AsphaltDamageSet001, Bark001, Bark002, Bark004, Bark007, Bark009, Bark010, Bark011, Bricks025, Bricks051, Bricks059, Bricks075A, Cardboard002, Cardboard004, Carpet012, Carpet014, Carpet015, Carpet016, Concrete016, Concrete034, Concrete037, Concrete040, Concrete045, Cork003, DiamondPlate003, Fabric019, Fabric030, Fabric036, Fabric045, Fabric062, Granite002A, Grass004, Gravel022, Gravel035, Gravel040, Gravel041, Ground023, Ground037, Ground048, Ground054, Ground067, Ground071, LeafSet002, LeafSet004, LeafSet006, LeafSet007, LeafSet008, LeafSet010, LeafSet011, LeafSet012, LeafSet014, LeafSet015, LeafSet017, LeafSet019, LeafSet021, LeafSet027, LeafSet028, Leather020, Leather026, Leather032, Marble001, Marble005, Marble014, Marble016, Metal009, Metal037, Metal038, Metal058C, OfficeCeiling001, PaintedBricks004, PaintedMetal006, PaintedMetal011, PaintedPlaster011, PaintedPlaster012, PaintedPlaster017, PaintedWood009A, Paper003, PavingStones042, PavingStones092, PavingStones115A, PavingStones115B, PavingStones119, PavingStones129, Planks004, Planks008, Plaster001, Plaster003, Rock032, Rock034, Rock051, Rubber004, Rust007, Rust008, Rust010, ScatteredLeaves001, SurfaceImperfections003, SurfaceImperfections015, SurfaceImperfections016, Terrazzo003, Terrazzo005, Tiles002, Tiles011, Tiles012, Tiles029, Tiles032, Tiles058, Tiles062, Tiles071, Tiles128B, Tiles133A, Wallpaper001A, Wicker001, Wicker011A, Wood022, Wood026, Wood027, Wood048, Wood051, Wood063, Wood066, Wood067, Wood091B, WoodChips001, WoodFloor016, WoodFloor034, WoodFloor039, WoodFloor040, WoodFloor041, WoodFloor043. (Evened out, resized and joined into sheets.) |
| [Poly Haven](https://polyhaven.com/) | Poly Haven / Rob Tuytel, Jan Burghardt, Dimitrios Savva, Dario Barresi, Charlotte Baglioni, eye- candy.xyz | CC0 1.0 | adams place bridge, aerial asphalt 1, asphalt 2 (Rob Tuytel), asphalt 4, asphalt floor (eye-candy.xyz), autumn park, brick wall 6 (Jan Burghardt), brick wall 2 (Dimitrios Savva), canary wharf, church bricks 3 (Rob Tuytel), cobblestone floor 8, concrete floor, concrete floor worn 1, concrete wall 8 (Dario Barresi & Charlotte Baglioni), factory brick (Rob Tuytel), green metal rust (Rob Tuytel), grey plaster 3 (Rob Tuytel), hexagonal concrete paving, kloppenheim 6, konigsallee, leadenhall market, marble 1 (Rob Tuytel), old bus depot, old tree in city park, palermo sidewalk, palermo square, paul lobe haus, pavement 3, piazza bologni, potsdamer platz, red brick 3 (Rob Tuytel), red bricks 4 (Rob Tuytel), rock wall 8, sandstone blocks 8 (Rob Tuytel), scuffed cement, small rural road, square cobblestone, syferfontein 1d clear, urban alley 1, urban courtyard, urban street 1, urban street 4, wide street 1, wood planks grey. (Evened out, resized and joined into sheets.) |
| [ShareTextures](https://www.sharetextures.com/) | ShareTextures | CC0 1.0 | Seen only in the videos. Colour over its mean, slopes, height and roughness in one picture; worn asphalt, evened out and woven with another. |

## 4. Things in the Street (Props & Scans)

*Urban prop scans referenced from the Bike Around NYC catalog.*  
**Status**: `Reference Catalog` · **Entries**: 8

| Source / Asset | Creator / Provider | License | Notes / Modifications |
|---|---|---|---|
| [American fire hydrant](https://sketchfab.com/3d-models/d021f42ea8c44afe9c90655beaa36d89) | Fayruso | CC BY 4.0 | One of two hydrants, made lighter; lettering removed, a second one painted black and aluminium. |
| [Angel Toowong Cemetery](https://sketchfab.com/3d-models/acd4b0c05caf458891ff98c686a52ea8) | ajwatson82 | CC BY 4.0 | Seen only in the videos. Cut and thinned, flattened into reliefs. |
| [Eagle](https://sketchfab.com/3d-models/96f3200230f3462cad010ba03880e1f3) | alto_scan | CC BY 4.0 | Seen only in the videos. Cut and thinned. |
| [Estàtua cuirassada, MNAT 7582](https://sketchfab.com/3d-models/7220b42eb1ac4eababdd369276da82b8) | mnattgn | CC BY 4.0 | Seen only in the videos. Cut and thinned, flattened into the trophies of the arch. |
| [George Washington by Jean- Antoine Houdon](https://sketchfab.com/3d-models/c5f60baffe534f0190b00cd74315e990) | jerryfisher | CC BY 4.0 | Seen only in the videos. Cut and thinned. |
| [Green City Trash Can](https://sketchfab.com/3d-models/c5d23e21daef4fc2a62704149f5f9af6) | Raffey | CC BY 4.0 | Made lighter; label plates taken off. |
| [Large Mailbox](https://sketchfab.com/3d-models/d3efdb58cce44aa78446f8c620e49738) | Raffey | CC BY 4.0 | Made lighter; lettering and scribbles painted out. |
| [Winged Victory of Samothrace](https://sketchfab.com/3d-models/e638978bc8e2494a9b5aa513312f70f7) | keiko60645 | CC BY 4.0 | Seen only in the videos. Cut and thinned, given a head and a trumpet, flattened into the reliefs of the arch. |

## 5. Cars, Vans and Trucks

*Vehicle scans with badges, plates and marks removed in the reference catalog.*  
**Status**: `Reference Catalog` · **Entries**: 13

| Source / Asset | Creator / Provider | License | Notes / Modifications |
|---|---|---|---|
| ['90 Light Commercial Truck - Low poly model](https://sketchfab.com/3d-models/663a0953c038434a918cb85725c88ffa) | DanielZhabotinsky | CC BY 4.0 | Badges, plates and cabin taken out, resized and thinned. |
| [American pickup truck](https://sketchfab.com/3d-models/2a3afc6780614a819fb575fee959b3ab) | local.yany | CC BY 4.0 | Seen only in the videos. |
| [Chevrolet Impala 2009 Sedan (Old)](https://sketchfab.com/3d-models/35a1d4c543174abab8ae05a49612bdd3) | MACULTARTS | CC BY 4.0 | Seen only in the videos. |
| [Dhl delivery van](https://sketchfab.com/3d-models/6f952a34d1f44905af42c803cba2805f) | movartD | CC BY 4.0 | Seen only in the videos. |
| [Fourd conFusion (Hatchback) WIP](https://sketchfab.com/3d-models/87e10ab19f4c461ab1251dc40e4916d2) | blendffnike | CC BY 4.0 | Seen only in the videos. |
| [Generic civil service vehicles pack](https://sketchfab.com/3d-models/8ff2a13f30914932a70c7950cfa58465) | comrade1280 | CC BY 4.0 | Eight of twelve: lettering taken off, some repainted, resized, thinned. |
| [Generic passenger car pack](https://sketchfab.com/3d-models/20f9af9b8a404d5cb022ac6fe87f21f5) | comrade1280 | CC BY 4.0 | Eight of ten cars: paint made changeable, resized, thinned, number plates added. |
| [Police car SUV](https://sketchfab.com/3d-models/3c00056ec42b4552804fe5f4e5af768f) | GrantLarcenie | CC BY 4.0 | Seen only in the videos. Turned into a plain family car: lettering, badges, bars and roof lights taken off, new materials. |
| [SAAB 9-5 blue sedan of 1997-2001](https://sketchfab.com/3d-models/4db0bcbc183a452eb3ef692cce2fe36f) | blendffnike | CC BY 4.0 | Seen only in the videos. |
| [Sedan car covered with a gray car cloth 3D scan](https://sketchfab.com/3d-models/5818270ead0649498ab6120604b19f7f) | albentan2012 | CC BY 4.0 | Thinned, greyed and resized. |
| [Suv Car](https://sketchfab.com/3d-models/a8cb5f05f13341af8b1cfc0958f88260) | appsnation.co | CC BY 4.0 | Seen only in the videos. |
| [Volkswagen van T6](https://sketchfab.com/3d-models/b36c0e9bf97b479f9193cce337f4d4c2) | IrisProcess | CC BY 4.0 | Seen only in the videos. |
| [Volvo S90 Recharge (Free)](https://sketchfab.com/3d-models/9462b07c10244fd4a28d86846dc9e3a9) | lazercar | CC BY 4.0 | Seen only in the videos. Badges, lettering and plates taken off, new materials, resized, partly thinned; seats, dashboard and wheel thinned. |

## 6. Food

*Photogrammetry food scans rendered for storefront adverts and menus in the reference catalog.*  
**Status**: `Reference Catalog` · **Entries**: 13

| Source / Asset | Creator / Provider | License | Notes / Modifications |
|---|---|---|---|
| [Apple](https://sketchfab.com/3d-models/152ca55383b2491e816f5ed5ac127677) | fredfroehlich | CC BY 4.0 | Standard menu/advert processing. |
| [Bagel](https://sketchfab.com/3d-models/eb3ff9a63a554526bab6318a1ef28706) | cyro | CC BY 4.0 | Standard menu/advert processing. |
| [Chocolate Chip Muffin](https://sketchfab.com/3d-models/ef68b3d335d945929ba9746b64f178d6) | terrielsimmons | CC BY 4.0 | Cut down to a few hundred triangles; rendered for menus. |
| [Cookie](https://sketchfab.com/3d-models/7e8ae4ada87f4bf498e1979a1231cf90) | Baton72 | CC BY 4.0 | Standard menu/advert processing. |
| [Doughnut photogrammetry](https://sketchfab.com/3d-models/b4d50597ef97453fbae92d276ba2de4a) | BWilkinson | CC BY 4.0 | Standard menu/advert processing. |
| [Homemade pizza](https://sketchfab.com/3d-models/0e6df6c6ca5a4140b5ace6a957046ce9) | christophe.bougere | CC BY 4.0 | Rendered from above and aslant, for pies and menus. |
| [Loaf of Bread, Lowpoly (Agisoft Photoscan)](https://sketchfab.com/3d-models/0d4da3e22a004645b2df75cf80601fc9) | thomascswalker | CC BY 4.0 | Cut down to a few hundred triangles; rendered for menus. |
| [Photo Scan Muffin - Low Tria](https://sketchfab.com/3d-models/beac0847c065485b96c383979bad3efe) | Horton | CC BY 4.0 | Cut down to a few hundred triangles; rendered for menus. |
| [Pizza](https://sketchfab.com/3d-models/3356144cda7f4b10a38231b06d9df544) | bjarque | CC BY 4.0 | Photographed in a virtual studio for an advert; rendered from above and aslant. |
| [Pizza "BigBoss" Pancho](https://sketchfab.com/3d-models/29832125251a44939fae1a21a3288f88) | ponomarovmax | CC BY 4.0 | Rendered from above and aslant, for pies and menus. |
| [Pizza! #3DST6](https://sketchfab.com/3d-models/5b72a76136d547bf9789db41ac2323e2) | vtsst | CC BY 4.0 | Rendered from above and aslant, for pies and menus. |
| [Sub Mid Poly](https://sketchfab.com/3d-models/a075f9b382f24e4e85363a3af97fe0a9) | sdimaging | CC BY 4.0 | Standard menu/advert processing. |
| [Tangerine](https://sketchfab.com/3d-models/86c9057e2b78440ab78b66ec4cb5d41f) | Jameswest | CC BY 4.0 | Standard menu/advert processing. |

## 7. Animals

*Animated animal scans referenced from the catalog.*  
**Status**: `Reference Catalog` · **Entries**: 2

| Source / Asset | Creator / Provider | License | Notes / Modifications |
|---|---|---|---|
| [Dog rigged](https://sketchfab.com/3d-models/c421cc55801544d1b40d30478fb9d88f) | Nyilonelycompany | CC BY 4.0 | Simplified, colour baked to its corners, a walk made for it, other coats and sizes; photographed in a virtual studio for an advert. |
| [Rock Pigeon - Columba livia](https://sketchfab.com/3d-models/12fac1c431644b7f9480079636aee332) | MooreLab | CC BY 4.0 | Seen only in the videos. Bent to stand, coloured, wings and legs modelled. |

## 8. People (Rider & Passers-by)

*Rider scan and MakeHuman / self-scan pedestrian references.*  
**Status**: `Reference Catalog` · **Entries**: 23

| Source / Asset | Creator / Provider | License | Notes / Modifications |
|---|---|---|---|
| [3D Scan](https://sketchfab.com/3d-models/06e53d28f19047cb9f3c55bc0afcb41a) | klickup | CC BY 4.0 | Seen only in the videos. Self-scan; head fitted to dressed body, recoloured, simplified, given joints. |
| [Aaron](https://sketchfab.com/3d-models/224fdbc958cf4afe8f2fc60c9a32fd24) | bisp | CC BY 4.0 | Seen only in the videos. Fitted to common skeleton, made-up colours, trade marks removed. |
| [Ahmed Rickann](https://sketchfab.com/3d-models/04ca8d9cb2dc4d69b9dc8ac01759258a) | KidpaddleetcieGlin | CC BY 4.0 | Skin from MakeHuman's own set, laid over heads of our own making. |
| [Anny, with the body data of MakeHuman](https://github.com/naver/anny) | NAVER, the MakeHuman community | Apache 2.0 CC0 1.0 | Eleven heads of people who do not exist, shaped from base body, dressed with skins and hair, simplified, given joints. |
| [Ballerine in coppia](https://sketchfab.com/3d-models/c9a9d012dbef4bb1837e51d979d27d0a) | fantascrivendo | CC BY 4.0 | Skin from MakeHuman's own set, laid over heads of our own making. |
| [Black Business Man](https://sketchfab.com/3d-models/bf6bfa7fb5b34b97b8eb790288461d0f) | bydabeats | CC BY 4.0 | Skin from MakeHuman's own set, laid over heads of our own making. |
| [Eric Neuman Doob / High Fidelity Avatar](https://sketchfab.com/3d-models/c30b13c1de1144308c6767b9c95fa276) | eric_neuman | CC BY 4.0 | Seen only in the videos. Self-scan of a head, fitted to dressed body, simplified, unwrapped anew, given joints. |
| [Jan Bidner](https://sketchfab.com/3d-models/a3dc501bae8c4c8ebfcaeada22fd8ace) | Jan.Bidner | CC BY 4.0 | Seen only in the videos. Self-scan of a whole person; head fitted to dressed body, simplified, unwrapped anew, given joints. |
| [Luis In 3D](https://sketchfab.com/3d-models/27f075887cc6448f9b0330fd289d670f) | Luis Zanforlin (lgomeszanforlin) | CC BY 4.0 | Seen only in the videos. Self-scan of a whole person; head fitted to dressed body, simplified, unwrapped anew, given joints. |
| [Makehuman Pajamas Girl Mocap Animation](https://sketchfab.com/3d-models/55d0e6fa4f904d3384c64acd5567397e) | archivednwyprofile | CC BY 4.0 | Skin from MakeHuman's own set, laid over heads of our own making. |
| [Me](https://sketchfab.com/3d-models/3f3debdf84514a99a0b1e821459dbe65) | miriba | CC BY 4.0 | Seen only in the videos. Self-scan of a whole person; head fitted to dressed body, simplified, unwrapped anew, given joints. |
| [Mesopotamian t pose](https://sketchfab.com/3d-models/a92cff1f383545f3abceed2f1f411991) | tguh.permadi | CC BY 4.0 | Curly hair, eyebrows and eyes from MakeHuman's set, fitted to heads of our own making, recoloured, simplified. |
| [Michał 3D - Photoscanned human face](https://sketchfab.com/3d-models/c49a92f2bd6c4ec0a488bdc0e381d31c) | Enlil Scan (enlil.scan) | CC BY 4.0 | Seen only in the videos. Self-scan of a head, fitted to dressed body, simplified, unwrapped anew, given joints. |
| [Photogrammetry_myself](https://sketchfab.com/3d-models/3c019f27151446bdaab63b1727e04d2e) | carlo.travaglio | CC BY 4.0 | Seen only in the videos. Self-scan; head fitted to dressed body, recoloured, simplified, given joints. |
| [Plant A Plant](https://sketchfab.com/3d-models/097469ef1d194e45804510db5c885970) | Benedikt.Eickhoff | CC BY 4.0 | Skin from MakeHuman's own set, laid over a head of our own making. |
| [Rastaman (jamaican singer)](https://sketchfab.com/3d-models/d27b5fcd41db44eab24efd1c79d9b0da) | mayantique | CC BY 4.0 | Braids, narrowed and fitted to a head of our own making, recoloured, simplified. |
| [Redhead Makehuman Character with PBR Textures](https://sketchfab.com/3d-models/9182e0209537438690ce86b8bede946b) | gluttonia (mertbbicak) | CC BY 4.0 | Hair from MakeHuman's set, fitted to a head of our own making, recoloured, simplified. |
| [Rigged T-Pose Human Male w 50 Face Blendshapes](https://sketchfab.com/3d-models/cc7e4596bcd145208a6992c757854c07) | Mike Alger, scanned by Doob, rigged by High Fidelity | CC BY 4.0 | The rider: grown by 2%, hands closed round grips, new skeleton/weights, gloves, hair and cloth reworked, colours changed. |
| [Roncho](https://sketchfab.com/3d-models/bb4a7096cea549ffa43cba7ca6ce7a83) | ronchoqa | CC BY 4.0 | Fitted to passers-by, marks removed, brightness matched, simplified, given joints. |
| [Self Portrait Nov2022](https://sketchfab.com/3d-models/b60f21db5f354c32af4d3e370a296491) | Artessa (artessa) | CC BY 4.0 | Seen only in the videos. Self-scan of a head, fitted to dressed body, simplified, unwrapped anew, given joints. |
| [Sodier 01](https://sketchfab.com/3d-models/24396769e3e74dbf8848117ee29fc0d9) | cleisonctga | CC BY 4.0 | Cap and short hair, fitted to heads of our own making, recoloured, simplified. |
| [Superfly](https://sketchfab.com/3d-models/5036462a7dfc408fa4f3cc92e07a5aa5) | Eva.Kraai | CC BY 4.0 | Short hair, eyebrows and lashes from MakeHuman's set, fitted, recoloured, simplified. |
| [Sveta](https://sketchfab.com/3d-models/7aec5e8dae5c4e18b36446432c2d91f5) | svetagolubeva | CC BY 4.0 | Seen only in the videos. Self-scan of a head, fitted to dressed body, simplified, unwrapped anew, given joints. |

## 9. Clothes and Hair

*Clothing, accessories, and hair scans referenced from the catalog.*  
**Status**: `Reference Catalog` · **Entries**: 23

| Source / Asset | Creator / Provider | License | Notes / Modifications |
|---|---|---|---|
| [Backpack (photogrammetry)](https://sketchfab.com/3d-models/d4b6b11d41ea401e98384401df735c12) | SmallpolyArt | CC BY 4.0 | Photographed in virtual studio for advert. |
| [Bicycle Helmet](https://sketchfab.com/3d-models/b8cd664ad39b47f48754a052779ee9ed) | WA7KVI | CC BY 4.0 | Photographed in virtual studio for advert. |
| [Black jacket coat](https://sketchfab.com/3d-models/2181e25803164fd690c0debb4d4f391a) | Style3D CG (Style3DMeta) | CC BY 4.0 | Jacket fitted to passers-by, marks removed, recoloured, simplified, given joints. |
| [Black Knit Beanie](https://sketchfab.com/3d-models/edb7f2c044b64d5da40484495239fee3) | arkify | CC BY 4.0 | Knit hat fitted to passers-by, marks removed, recoloured, simplified, given joints. |
| [Black simple outfit](https://sketchfab.com/3d-models/606416bf37b947e3890fcd1c16e70b8f) | Style3D CG (Style3DMeta) | CC BY 4.0 | Seen only in videos. Jumper/trousers fitted to scanned people, recoloured, simplified, given joints. |
| [Black white matching tank and pants tracksuit](https://sketchfab.com/3d-models/bd52e9e6b01042acbddf0ce86cbcc5ff) | Style3D CG (Style3DMeta) | CC BY 4.0 | Trousers and shoes fitted to passers-by, marks removed, recoloured, simplified, given joints. |
| [Brown outwear](https://sketchfab.com/3d-models/574561446eff4fb0a6746fe931662dd3) | Style3D CG (Style3DMeta) | CC BY 4.0 | Long coat fitted to passers-by and scanned people, marks removed, recoloured, simplified, given joints. |
| [Dark gray vest pleated long skirt suit](https://sketchfab.com/3d-models/ce3cdab5e6034aeda9f3ddf7a2456ecf) | Style3D CG (Style3DMeta) | CC BY 4.0 | Skirt fitted to passers-by, marks removed, recoloured, simplified, given joints. |
| [Farmer Worksuit FREE 3D MODEL](https://sketchfab.com/3d-models/06ef6cfe922c45bf865045c6ad04e623) | free3dmodels | CC BY 4.0 | Skin from MakeHuman's set, laid over heads of our own making. |
| [Jacket Coat](https://sketchfab.com/3d-models/df3ad1c552794e31bd590265135af614) | Style3D CG (Style3DMeta) | CC BY 4.0 | Jacket fitted to passers-by, marks removed, recoloured, simplified, given joints. |
| [Khaki woven symmetrical loose jacket](https://sketchfab.com/3d-models/491211137ebc4a21b014e1b3cddc455d) | Style3D CG (Style3DMeta) | CC BY 4.0 | Jacket fitted to passers-by, marks removed, recoloured, simplified, given joints. |
| [Knitted Hooded Short Sweater/ hoodie](https://sketchfab.com/3d-models/9abfb22e16564d4587bb8dbbc7a61de3) | Style3D CG (Style3DMeta) | CC BY 4.0 | Advert photo; hooded sweater fitted to passers-by, marks removed, recoloured, simplified, given joints. |
| [Leather driving gloves - 3D Scan](https://sketchfab.com/3d-models/e47dd2b1c075455e85962ccc8330170e) | EveBatStudios | CC BY 4.0 | Photographed in virtual studio for advert. |
| [Leather Jacket by Patrick Murray](https://sketchfab.com/3d-models/8f9de2ea0e2349ddbc86ca1fde1a029b) | Patrick Murray (PMichaelMurray) | CC BY 4.0 | Photographed in virtual studio for advert. |
| [Man Black Business Suit](https://sketchfab.com/3d-models/7a669a06fb954d459985ccaa98672177) | Style3D CG (Style3DMeta) | CC BY 4.0 | Suit and trousers fitted to passers-by and scanned people, marks removed, recoloured, simplified, given joints. |
| [PB135 Shoe Low](https://sketchfab.com/3d-models/1ed333dc22e74cf6b4aeb2c9dabd469c) | scanimate.io | CC BY 4.0 | Shoes fitted to passers-by and scanned people, marks removed, recoloured, simplified, given joints. |
| [PB158 Sneaker Low](https://sketchfab.com/3d-models/d1bb68aebb1b4532b026d8eb824d4c15) | scanimate.io | CC BY 4.0 | Advert photo; shoes fitted to passers-by and scanned people, marks removed, recoloured, simplified, given joints. |
| [PB170 Sneaker Low](https://sketchfab.com/3d-models/8a3a89158bff4d65813d5fe5607c5d14) | scanimate.io | CC BY 4.0 | Photographed in virtual studio for advert. |
| [Purple Down Coat](https://sketchfab.com/3d-models/482f2f6b0724424093a958cbcb65ca2c) | Style3D CG (Style3DMeta) | CC BY 4.0 | Advert photo; quilted coat/jacket fitted to passers-by and scanned people, marks removed, recoloured, simplified, given joints. |
| [Realistic Human Eye](https://sketchfab.com/3d-models/417cbd1aac554ea189966250b784ab6f) | Dessen | CC BY 4.0 | Only the iris, recoloured; photographed in a virtual studio for an advert. |
| [Red and black plaid Christmas suit](https://sketchfab.com/3d-models/13ab49e2d1d2416ba84497cdaf08c44d) | Style3D CG (Style3DMeta) | CC BY 4.0 | Figure/clothes fitted to passers-by; hands fitted to scanned people; marks removed, recoloured, simplified, given joints. |
| [Shirt sweater jeans suit](https://sketchfab.com/3d-models/aa3e0287c2a44f448cdfefa098542a56) | Style3D CG (Style3DMeta) | CC BY 4.0 | Jeans fitted to passers-by, marks removed, recoloured, simplified, given joints. |
| [Sweatshirt and jacket and workwear pants](https://sketchfab.com/3d-models/ceabc26ccd8a48ed9dea753c6f7bcd2e) | Style3D CG (Style3DMeta) | CC BY 4.0 | Jacket/sweatshirt/trousers fitted to passers-by and scanned people, marks removed, recoloured, simplified, given joints. |

## 10. Movement (Motion Capture)

*Open motion-capture datasets for pedestrian locomotion.*  
**Status**: `Reference Catalog` · **Entries**: 2

| Source / Asset | Creator / Provider | License | Notes / Modifications |
|---|---|---|---|
| [100STYLE](https://www.ianxmason.com/100style/) | Ian Mason, Sebastian Starke and Taku Komura | CC BY 4.0 | Cut to loops and fitted to passers-by; some poses made by hand from it. |
| [RoboMoCap](https://huggingface.co/datasets/bitrobot/robomocap) | Mayur Deshmukh, Aaron Tung, Junyi Li, Nikash Bhardwaj, Ademi Adeniji, Vincent Liu, Michael Cho and Jiafei Duan (BitRobot) | CC BY 4.0 | Cut to the moments used, 30 frames a second, joints as turns. |

## 11. Sounds (Audio Effects & Ambience)

*All 108 Freesound recordings from the reference attribution catalog. Bike Delhi NCR synthesizes live cycling audio procedurally via Web Audio API (`src/audio/DelhiSoundscape.ts`).*  
**Status**: `Reference Catalog` · **Entries**: 108

| Source / Asset | Creator / Provider | License | Notes / Modifications |
|---|---|---|---|
| [2000 Nissan Maxima Car Horn](https://freesound.org/s/331540/) | jmpeeples | CC0 1.0 | — |
| [2006 Escape Hybrid Horn Honk Long](https://freesound.org/s/378106/) | DomainHunter | CC BY 3.0 | — |
| [2006 Escape Hybrid Impatient Honks](https://freesound.org/s/378105/) | DomainHunter | CC BY 3.0 | — |
| [2009 Silverado Horn Honk 15 feet](https://freesound.org/s/377249/) | DomainHunter | CC BY 3.0 | — |
| [2010 Corolla Horn](https://freesound.org/s/381775/) | DomainHunter | CC BY 3.0 | — |
| [2012 Camry 2200rpm](https://freesound.org/s/370320/) | DomainHunter | CC BY 3.0 | — |
| [2013 Dodge Charger Car Horn](https://freesound.org/s/331542/) | jmpeeples | CC0 1.0 | — |
| [2017 Sonata Hybrid Horn](https://freesound.org/s/381774/) | DomainHunter | CC BY 3.0 | — |
| 110705_14 (3) car horn, 120213_01 car horn (3), 120216_02 car horn with vehicle noise (4) | toiletrolltube | CC0 1.0 | — |
| 120307_ManhattanWide01, 120308_Manhattan59th01, 120308_NYTbldg01, 120308_NYTbldg02, 120308_NYTbldg06n, 120308_TimesSquareOp02 | blaukreuz | CC0 1.0 | — |
| 20060402.pigeon | dobroide | CC BY 4.0 | — |
| Air conditioning 1, Bells Bong | freemaster2 | CC BY 4.0 / CC0 1.0 | — |
| AMB_Siren_Police_Misc_Stationary_001, MISC_Police_Siren_Various_Stationary_001, MISC_Police_Siren_Wailer_Static_001 | conleec | CC0 1.0 | — |
| Appliance - refrigerator running | jodybruchon | CC0 1.0 | — |
| Auto horn honk annoyed echo Gaza 2016 | kyles | CC0 1.0 | — |
| Ball dropping on bench | casemundy | CC0 1.0 | — |
| Bamboo Swing, A3, Construction, Jackhammer Excavator, A, Hammering Nails, Close, A, Horse Whinny, Close, A | InspectorJ (www.jshaw.co.uk) of Freesound.org | CC BY 3.0 / CC BY 4.0 / CC0 1.0 | — |
| Bathroom_Tiles-Handled-03 | D W | CC BY 4.0 | — |
| Beating wings of a pigeon | gerardcatala | CC0 1.0 | — |
| Bell Ring | qubodup | CC0 1.0 | — |
| Bicycle_Bell_from_BikeKitchen_Augsburg_09 | geraldfiebig | CC0 1.0 | — |
| Bicycle-bell_03 | newagesoup | CC0 1.0 | — |
| Bicycle-pedal | gerfaut83 | CC0 1.0 | — |
| Bicycle | JoneagleX | CC0 1.0 | — |
| Bike bell, Skateboard Sound | dersuperanton | CC BY 4.0 / CC0 1.0 | — |
| BIKE CHAIN - 2 | SamuelGremaud | CC0 1.0 | — |
| Bike Tire Quick Double Stop | RoofDog | CC0 1.0 | — |
| Bike wheel, coasting, medium speed, Indoor adult murmur, large group | SpliceSound | CC0 1.0 | — |
| Bike_click2, Bike_gear_shift_click, Bike_thump3, Bike_thumps_front, Tire_thump | ChemiCatz | CC0 1.0 | — |
| Bike_Wreck | 1sticky8 | CC0 1.0 | — |
| Birds_2, Rustling_leaves | laurenmg95 | CC BY 4.0 / CC0 1.0 | — |
| Birds_early_morning_5, Pigeons_wings | Zabuhailo | CC BY 4.0 | — |
| BMW 530D E60 Exterior Passby, BMW F12 640D (120/130kmph), Cars in motion Random Car Passby 2, Cars in motion wet asphalt passby, Renault kangoo 1.6 16v passby, Renault Master 28dTi, Renault Master F3500 dCi135 | Soundholder | CC BY 3.0 | — |
| Bus Idle 1 | Rylius | CC BY 4.0 | — |
| Bus Step Lowering FS | Sailor55 | CC BY 4.0 | — |
| Cafe_burger_king_161021_0310 | AlexanderChe | CC0 1.0 | — |
| Car Horn | Audy_Leonard | CC0 1.0 | — |
| Car soundz | Vesperia94 | CC0 1.0 | — |
| Car_horn_long, Car_horn_mid | Adam_N | CC0 1.0 | — |
| Caralarm | soundingoffagain | CC0 1.0 | — |
| Cash Register Purchase | Zott820 | CC0 1.0 | — |
| Cemeterygate3 | celadon_noise | CC0 1.0 | — |
| Chrysler LHS tire squeal 03 | audible-edge | CC0 1.0 | — |
| Churchbell 1 | derjuli | CC0 1.0 | — |
| City Car Horn Noise, City Droping of Truck Tailgate, City Passing Subway Train, City Roadsweeper with Sidewalk Noise, Sidewalk Noise with Car Breaks Squeeks | synthetic-oz | CC BY 3.0 | — |
| City sound | nikviolinist97 | CC0 1.0 | — |
| Clad Quarter 6 | greenvwbeetle | CC0 1.0 | — |
| Clap | Kyanite_ | CC0 1.0 | — |
| Closing a car door | Eelke | CC BY 3.0 | — |
| ClothesDryer1 | MaudeCat | CC0 1.0 | — |
| ComfortBikeRide, Dog Barking in Brussels Street | Iwan Gabovitch (qubodup) | CC BY 3.0 / CC BY 4.0 | — |
| Cowbell (cowbell_ff_2.wav) | Samulis | CC0 1.0 | — |
| Creaking sailing boat | jimsim | CC BY 4.0 | — |
| Crowd Noise 1 | iamazerrad | CC0 1.0 | — |
| Cups tinkling | Moggi | CC BY 3.0 | — |
| Cutlery 2 | Aiwha | CC BY 4.0 | — |
| Dog barking | MichelleGrobler | CC0 1.0 | — |
| Door Knock | Timmeh515 | CC0 1.0 | — |
| Dropping and picking up Keys 1 | vince2323 | CC BY 4.0 | — |
| Epson receipt printer3 | azumarill | CC0 1.0 | — |
| Explosion In The Air | TunePocket (miksmusic) | CC BY 3.0 | — |
| Footsteps on concrete | callumgrgbrrgbrvb | CC0 1.0 | — |
| Footsteps with Concrete and Gravel | Alhoon | CC0 1.0 | — |
| Found can crush 2 | apinasaundi | CC0 1.0 | — |
| Frying pan | Kalou | CC BY 3.0 | — |
| GullsChatter | LouisDirector | CC0 1.0 | — |
| Gym Lights Powering Up | OBXJohn | CC0 1.0 | — |
| Hairdryer | Cigaro30 | CC BY 3.0 | — |
| Helicopter.L | nhaudio | CC BY 4.0 | — |
| Horse Clip Clopping Downhill (stereo) | swiftoid | CC0 1.0 | — |
| Idle truck | Corsica_S | CC BY 4.0 | — |
| Medium Crowd Clapping 1 | jentlemen | CC0 1.0 | — |
| Metallic_Scraping_Frantic | mickyman5000 | CC0 1.0 | — |
| More glasses clinking | ToddBradley | CC0 1.0 | — |
| NYC_Subway train, screeching to a halt | carroll27 | CC0 1.0 | — |
| One bark of a poodle dog | fabiopx | CC0 1.0 | — |
| People 02 | VKProduktion | CC0 1.0 | — |
| Pig - Grunt 3 - 96kHz, Pig - Multiple Snorts 2 | JarredGibb | CC0 1.0 | — |
| Pouring Wine | bfederi1 | CC0 1.0 | — |
| Pressing a light toggle switch | hintringer | CC0 1.0 | — |
| Raod Noise Over Steel Plates Bangkok | freesoundjon01 | CC0 1.0 | — |
| Riding skateboard on road | FartBiscuit1700 | CC BY 3.0 | — |
| Ryuuzan_shop_door_bell00 | ryuuzan | CC0 1.0 | — |
| S-Bahn Train 5 | simgo | CC0 1.0 | — |
| S010_Engine_Idle_Mono | Pól | CC0 1.0 | — |
| Saw_01 | isaacpauls | CC0 1.0 | — |
| Scissors cutting paper 2, Water splash 1 | swordofkings128 | CC0 1.0 | — |
| Short pigeon wing flap | zouzmusic | CC0 1.0 | — |
| SIREN BLIPS, WaHi Airbrakes blast, WaHi siren chirps, WaHi siren to loop | chripei | CC0 1.0 | — |
| Small Thuds | Nightflame | CC0 1.0 | — |
| Sparrows | ERH | CC BY 3.0 | — |
| Squeaky Wheels | meggiepie | CC0 1.0 | — |
| Staten Island Ferry Horn (Close), Staten Island Ferry Horn | nathanvladimirovich | CC0 1.0 | — |
| Steam iron | dersinnsspace | CC0 1.0 | — |
| Steam_burst | pengo_au | CC0 1.0 | — |
| Traffic | jjjeahh | CC0 1.0 | — |
| Train Diesel Double Horn from Class 142 with Reverb | AMBIOSIS | CC BY 4.0 | — |
| Train1 | Andrew Duke | CC BY 3.0 | — |
| Trash Truck Reverse Beep | mkoenig | CC BY 3.0 | — |
| Vinyl Lead-In Groove 02 | Groschi | CC0 1.0 | — |
| Waitingforbuspneumaticsnewyorkcity | edbles | CC BY 3.0 | — |
| Washing machine | michorvath | CC0 1.0 | — |
| Water, mall fountain | giddster | CC0 1.0 | — |
| WaterRunning01 | Shain_T | CC0 1.0 | — |
| Wave close coast small 006 / 008 / 009 | klankbeeld of Freesound.org | CC BY 3.0 / CC BY 4.0 | — |
| Windy autumn - bicycle arriving and hand-breaking | whirlproductions | CC0 1.0 | — |
| Wood - Chopping 1 snappy | ldezem | CC0 1.0 | — |
| Zip Unzip | bbrocer | CC0 1.0 | — |

## 12. Voices (Speech Synthesis)

*Speech synthesis models & neural audio codec referenced in the catalog.*  
**Status**: `Reference Catalog` · **Entries**: 2

| Source / Asset | Creator / Provider | License | Notes / Modifications |
|---|---|---|---|
| [Maya-1, a model that speaks](https://huggingface.co/maya-research/maya1) | Maya Research | Apache 2.0 | Spoken street lines, trimmed, paced and levelled. |
| [SNAC, a codec for speech](https://github.com/hubertsiuzdak/snac) | Hubert Siuzdak | MIT | Spoken street lines, trimmed, paced and levelled. |

## 13. Lettering (Typefaces & Fonts)

*Complete typeface attribution list from the reference catalog. Bike Delhi NCR directly loads Inter, Noto Sans Devanagari, and Playfair Display via Google Fonts.*  
**Status**: `Reference Catalog` · **Entries**: 36

| Source / Asset | Creator / Provider | License | Notes / Modifications |
|---|---|---|---|
| Abril Fatface | TypeTogether | OFL 1.1 | Reserved font name(s): "Abril", "Abril Fatface" |
| Alfa Slab One | The Alfa Slab One Project Authors | OFL 1.1 | Reserved font name(s): "Alfa Slab" |
| Anton | The Anton Project Authors | OFL 1.1 | — |
| Archivo Black | The Archivo Black Project Authors | OFL 1.1 | — |
| Bangers, Barlow, Barlow Condensed (street covers & printed things), Bebas Neue | Typeface Authors | OFL 1.1 | — |
| Blankenburg | Peter Wiegel | OFL 1.1 | — |
| BM Jua | Woowa Brothers Corporation | OFL 1.1 | Reserved font name(s): "BM JUA" |
| Bungee | The Bungee Project Authors | OFL 1.1 | — |
| Cinzel | The Cinzel Project Authors | OFL 1.1 | — |
| DM Serif Display | Adobe Systems Inc. / Google LLC | OFL 1.1 | Reserved font name(s): "Source" |
| EB Garamond | Georg Duffner | OFL 1.1 | — |
| Figtree | The Figtree Project Authors | OFL 1.1 | — |
| Fraunces, Gloock, Great Vibes, Instrument Serif, Inter | Typeface Authors | OFL 1.1 | — |
| Kalam | Indian Type Foundry | OFL 1.1 | — |
| Kaushan Script | Pablo Impallari, Igino Marini | OFL 1.1 | — |
| League Spartan | Micah Rich, Caroline Hadilaksono, Tyler Finck | OFL 1.1 | — |
| Lobster | The Lobster Project Authors | OFL 1.1 | Reserved font name(s): "Lobster" |
| LXGW WenKai | LXGW / The Klee Project Authors | OFL 1.1 | — |
| Montserrat | The Montserrat Project Authors | OFL 1.1 | — |
| Noto Sans, Noto Serif, Noto Serif Hebrew, Noto Naskh Arabic | Google LLC | OFL 1.1 | — |
| Noto Sans CJK & Noto Serif CJK | Adobe | OFL 1.1 | Reserved font name(s): "Source" |
| Old Standard TT | Alexey Kryukov | OFL 1.1 | — |
| Open DIN | OSP, Antoine Begon, Ludivine Loiseau, Harrisson | OFL 1.1 | — |
| Pacifico | The Pacifico Project Authors | OFL 1.1 | — |
| Permanent Marker | Font Diner, Inc. | Apache 2.0 | — |
| Poppins | Indian Type Foundry | OFL 1.1 | — |
| Quattrocento | Pablo Impallari | OFL 1.1 | — |
| Quicksand | The Quicksand Project Authors | OFL 1.1 | — |
| Righteous | Brian J. Bonislawsky DBA Astigmatic | OFL 1.1 | Reserved font name(s): "Righteous" |
| Roboto Slab | Google Inc., Christian Robertson | Apache 2.0 | — |
| Rubik Mono One | The Rubik Project Authors | OFL 1.1 | — |
| Shrikhand | Jonny Pinhorn | OFL 1.1 | — |
| Space Grotesk | The Space Grotesk Project Authors | OFL 1.1 | — |
| Special Elite | Brian J. Bonislawsky DBA Astigmatic | Apache 2.0 | — |
| TeX Gyre | Boguslaw Jackowski & Janusz M. Nowacki | GUST Font License | — |
| Vollkorn | Friedrich Althausen, Jan Yanone Gerner | OFL 1.1 | — |

## 14. Software Libraries

*Core open-source software libraries credited in the reference catalog.*  
**Status**: `Reference Catalog` · **Entries**: 4

| Source / Asset | Creator / Provider | License | Notes / Modifications |
|---|---|---|---|
| [earcut](https://www.npmjs.com/package/earcut) | Copyright (c) 2026, Mapbox | ISC | Version 3.2.4 (reference catalog) |
| [three.js](https://threejs.org/) | Copyright © 2010–2026 three.js authors | MIT | Version 0.186.1 (reference catalog) |
| [meshoptimizer](https://github.com/zeux/meshoptimizer) | Copyright 2016–2026 Arseny Kapoulkine | MIT | — |
| [fflate](https://github.com/101arrowz/fflate) | Copyright 2023 Arjun Barrett | MIT | — |

## 15. Full License Texts & Notices

*Full permissive license texts and summary notices for all credited works.*  
**Status**: `Reference Catalog` · **Entries**: 6

### ISC License (earcut) (`ISC`)
**Copyright (c) 2026, Mapbox**

Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies. THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

### MIT License (three.js, meshoptimizer, fflate) (`MIT`)
**Three.js Authors, Arseny Kapoulkine, Arjun Barrett**

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

### SIL Open Font License 1.1 (Summary of Key Conditions) (`OFL 1.1`)
**SIL International**

1) Neither the Font Software nor any of its individual components, in Original or Modified Versions, may be sold by itself. 2) Original or Modified Versions may be bundled, redistributed and/or sold with any software, provided that each copy contains the copyright notice and this license. 3) No Modified Version may use the Reserved Font Name(s) unless explicit written permission is granted. 4) Names of Copyright Holders/Authors may not be used to promote or endorse any Modified Version without permission. 5) The Font Software must be distributed entirely under this license.

### Apache License 2.0 (`Apache 2.0`)
**Apache Software Foundation** — http://www.apache.org/licenses/LICENSE-2.0

Standard permissive license with patent grant; requires preserving copyright/license notices and stating changes in modified files.

### GUST Font License (`LPPL v1.3c+`)
**GUST e-Foundry (TeX Gyre)** — http://tug.org/fonts/licenses/GUST-FONT-LICENSE.txt

Distributed under LPPL v1.3c or later; derived works are requested to change font and manifest names.

### CC0 1.0 Universal, CC BY 3.0 / 4.0 & ODbL 1.0 (`CC0 / CC BY / ODbL`)
**Creative Commons / Open Data Commons** — https://creativecommons.org/licenses/

CC0 1.0 dedicates works to the public domain without restriction. CC BY 3.0 / 4.0 allow sharing and adaptation with attribution, license link, and indication of changes made. ODbL 1.0 applies to derivative OpenStreetMap / Overture map databases.

## 16. Headless Blender City Pipeline (Gizmo Labs Guide & Delhi Blueprint)

*Credits from Build any city in 3D with Claude Code and Blender (https://gizmo-labs.com/guides/claude-code-blender-city/) and the companion Delhi NCR 3D City Model Blueprint implemented in blender-city/.*  
**Status**: `Reference Catalog` · **Entries**: 9

| Source / Asset | Creator / Provider | License | Notes / Modifications |
|---|---|---|---|
| [Gizmo Labs — Build any city in 3D with Claude Code and Blender](https://gizmo-labs.com/guides/claude-code-blender-city/) | Gizmo Labs | Methodology & Guide | 10-stage headless pipeline, 1.5km inner zone / 500m outer tiles, pitched roofs, monument exclusion, shader bevels, shadow-matched sun & automated QC assertions. |
| [Geofabrik Regional OpenStreetMap Extract & osmium](https://download.geofabrik.de/asia/india/northern-zone-latest.osm.pbf) | OpenStreetMap Contributors / Geofabrik / osmcode | ODbL 1.0 | Referenced by blender-city/scripts/01_fetch_osm.sh for offline Delhi NCR layer clipping. |
| [NASA SRTM 30 m DEM via OpenTopoData](https://api.opentopodata.org/) | NASA / USGS / OpenTopoData | Public Domain | Referenced by blender-city/scripts/02_fetch_dem.py with morphological bare-earth opening filter. |
| [Esri / Vantor / Earthstar Geographics Satellite Imagery](https://gizmo-labs.com/guides/claude-code-blender-city/) | Esri, Vantor, Earthstar Geographics, GIS User Community | Educational Demo Only | Referenced for educational satellite basemap draping (check commercial license before selling renders). |
| [Poly Haven — Jacaranda Tree (Leaves Reference)](https://polyhaven.com/a/jacaranda_tree) | Rob Tuytel & Rico Cilliers | CC0 1.0 | Referenced in the Gizmo Labs Blender guide. |
| [Poly Haven — Additional Textures & Street Props](https://polyhaven.com/) | James Ray Cock, Josh Dean, GurJas Studios, Gonçalo Felício, Kirill Sannikov, Stuart Attenborrow, Amal Kumar, Charlotte Baglioni, Christopher Melani | CC0 1.0 | Outdoor Table Chair Set 01, Planter Box 01–03, Street Lamp 01/02, Large Iron Gate, Metal Trash Can, Fire Hydrant, Painted Wooden Bench, Modular Street Seating, Shrub 01–04, Plastered Wall, Red Plaster Weathered, Grass Ground, Park Dirt, Brick Wall 12, Pine Bark. |
| [Three D Scans](https://threedscans.com/) | Oliver Laric | Public Scan Archive | Classical statue scans credited in the Gizmo Labs Rome guide. |
| [Cinzel Typeface](https://fonts.google.com/specimen/Cinzel) | Natanael Gama | OFL 1.1 | Monumental display lettering credited in the Gizmo Labs guide. |
| [Blender 4.x & Python Scientific Stack](https://www.blender.org/) | Blender Foundation, Shapely, SciPy, NumPy, Matplotlib | GPL / BSD / Permissive | Headless scene generation & Cycles rendering stack in blender-city/scripts/05_build_scene.py. |

