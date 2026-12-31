export interface CreditItem {
  name: string;
  url?: string;
  creator?: string;
  license?: string;
  notes?: string;
}

export interface CreditSection {
  id: string;
  title: string;
  description: string;
  badge: "Active in Build" | "Reference Catalog";
  items: CreditItem[];
}

export const CREDIT_SECTIONS: CreditSection[] = [
  {
    "id": "direct",
    "title": "A. Directly Used & Bundled in Bike Delhi NCR",
    "description": "Assets, CC0 PBR textures, HDRI lighting, libraries, fonts, and data pipelines actively bundled or executed inside Bike Delhi NCR.",
    "badge": "Active in Build",
    "items": [
      {
        "name": "Poly Haven — kloofendal 48d partly cloudy puresky (1K HDR)",
        "url": "https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky",
        "creator": "Greg Zaal & Jarod Guest",
        "license": "CC0 1.0",
        "notes": "Bundled in public/hdri/kloofendal_48d_puresky_1k.hdr for photorealistic PMREM sky reflections & IBL."
      },
      {
        "name": "Poly Haven — asphalt 02 (diff, nor_gl, rough)",
        "url": "https://polyhaven.com/a/asphalt_02",
        "creator": "Rob Tuytel",
        "license": "CC0 1.0",
        "notes": "Bundled & optimized in public/textures/asphalt_02_*.jpg; blended beneath Delhi painted yellow/black curbs & white dashed lane markings."
      },
      {
        "name": "Poly Haven — sandstone blocks 08 (diff, nor_gl, rough)",
        "url": "https://polyhaven.com/a/sandstone_blocks_08",
        "creator": "Rob Tuytel",
        "license": "CC0 1.0",
        "notes": "Bundled & optimized in public/textures/sandstone_blocks_08_*.jpg for India Gate, Red Fort, Qutub Minar, Humayun's Tomb & Lutyens' facades."
      },
      {
        "name": "Poly Haven — grey plaster 03 (diff, nor_gl)",
        "url": "https://polyhaven.com/a/grey_plaster_03",
        "creator": "Rob Tuytel",
        "license": "CC0 1.0",
        "notes": "Bundled & optimized in public/textures/grey_plaster_03_*.jpg for Connaught Place stucco, colonnades, concrete viaducts & terraces."
      },
      {
        "name": "Poly Haven — pavement 03 (diff, nor_gl)",
        "url": "https://polyhaven.com/a/pavement_03",
        "creator": "Poly Haven",
        "license": "CC0 1.0",
        "notes": "Bundled & optimized in public/textures/pavement_03_*.jpg for urban Delhi plaza & Kartavya Path stone ground."
      },
      {
        "name": "Poly Haven — red brick 03 (diff, nor_gl)",
        "url": "https://polyhaven.com/a/red_brick_03",
        "creator": "Rob Tuytel",
        "license": "CC0 1.0",
        "notes": "Bundled & optimized in public/textures/red_brick_03_*.jpg for Old Delhi masonry & Central Park radial walkways."
      },
      {
        "name": "Poly Haven — clay roof tiles 02 (diff, nor_gl)",
        "url": "https://polyhaven.com/a/clay_roof_tiles_02",
        "creator": "Amal Kumar",
        "license": "CC0 1.0",
        "notes": "Bundled & optimized in public/textures/clay_roof_tiles_02_*.jpg; powers Gizmo Labs–style terracotta pitched hip roofs across Old Delhi & residential zones."
      },
      {
        "name": "Poly Haven — grass medium 01 (nor_gl)",
        "url": "https://polyhaven.com/a/grass_medium_01",
        "creator": "Poly Haven",
        "license": "CC0 1.0",
        "notes": "Bundled & optimized in public/textures/grass_medium_01_nor.jpg; layers photographic grass micro-relief over sunlit mowing-striped lawns across Central Park, Kartavya Path, India Gate & Lodhi Garden."
      },
      {
        "name": "Three.js (r187 WebGPU / TSL / MRT)",
        "url": "https://threejs.org/",
        "creator": "Copyright © 2010–2026 three.js authors",
        "license": "MIT",
        "notes": "Core rendering engine (`three@0.187.0`): WebGPURenderer, WebGL2 fallback, RenderPipeline, GTAONode, DenoiseNode, BloomNode, SMAANode, CSMShadowNode, SkyMesh, HDRLoader."
      },
      {
        "name": "Rapier3D WASM Physics (@dimforge/rapier3d-compat)",
        "url": "https://rapier.rs/",
        "creator": "Dimforge",
        "license": "Apache 2.0",
        "notes": "Installed dependency (`^0.14.0`): collision detection, raycasting, and rigid-body physics for cycling and buildings."
      },
      {
        "name": "earcut (3.0.1)",
        "url": "https://www.npmjs.com/package/earcut",
        "creator": "Copyright (c) 2026, Mapbox",
        "license": "ISC",
        "notes": "Polygon triangulation with interior courtyard holes inside the Web Worker chunk builder."
      },
      {
        "name": "Lucide Icons (lucide)",
        "url": "https://lucide.dev/",
        "creator": "Lucide Contributors",
        "license": "ISC",
        "notes": "Installed icon package (`^1.97.0`)."
      },
      {
        "name": "Vite & TypeScript",
        "url": "https://vite.dev/",
        "creator": "Evan You / Microsoft",
        "license": "MIT / Apache 2.0",
        "notes": "Build bundler (`vite@8.4.5`) and static type checker (`typescript@7.1.2`)."
      },
      {
        "name": "Google Fonts: Inter, Noto Sans Devanagari, Playfair Display",
        "url": "https://fonts.google.com/",
        "creator": "Rasmus Andersson, Google LLC, Claus Eggers Sørensen",
        "license": "OFL 1.1",
        "notes": "Loaded in index.html for crisp English & Devanagari HUD typography and bilingual road signage."
      },
      {
        "name": "OpenStreetMap & Overture Maps Pipeline Schema (release/2026-12-16.0)",
        "url": "https://overturemaps.org/",
        "creator": "Overture Maps Foundation, OpenStreetMap contributors, Microsoft",
        "license": "ODbL 1.0",
        "notes": "Referenced by `pipeline/extract_delhi.sql` and WGS84/ENU landmark anchoring at Connaught Place (`28.6315°N, 77.2167°E`)."
      },
      {
        "name": "Bike Around NYC — Inspiration & Attribution Catalog",
        "url": "https://bikenyc.netlify.app/",
        "creator": "Bike Around NYC Creator",
        "license": "Reference Catalog",
        "notes": "Architectural & visual reference inspiration. All 15 sections of upstream asset credits are preserved in full below for attribution transparency."
      }
    ]
  },
  {
    "id": "city",
    "title": "1. The City (Maps, Buildings, Imagery & Data)",
    "description": "Open map, terrain, imagery, transit, and building records. Reuse & Disclaimers: Map database derived from OSM and Overture Maps is offered under ODbL 1.0. Bike Delhi NCR is not affiliated with or endorsed by Lyft, NYC, MTA, or upstream agencies.",
    "items": [
      {
        "name": "OpenStreetMap",
        "url": "https://www.openstreetmap.org/copyright",
        "creator": "OpenStreetMap contributors",
        "license": "ODbL 1.0",
        "notes": "Streets, buildings, parks, paths and street furniture, cut into tiles; widths, kerbs, heights and kinds of building worked out where the map has none; drawn as a map for the docks' boards, with the docks and bike lanes of the game's own map; shore, streets and houses of the opening's picture; where each tree stands and what kind it is; outlines of the lakes, for the view from afar."
      },
      {
        "name": "Overture Maps: buildings, infrastructure",
        "url": "https://overturemaps.org/",
        "creator": "Overture Maps Foundation, OpenStreetMap contributors, Microsoft",
        "license": "ODbL 1.0",
        "notes": "Building outlines, parts, heights and colours, merged with the street map."
      },
      {
        "name": "Overture Maps: places",
        "url": "https://overturemaps.org/",
        "creator": "Overture Maps Foundation, Meta, Foursquare Labs, Inc., AllThePlaces",
        "license": "CDLA Permissive 2.0 Apache 2.0",
        "notes": "Only the trade of each shop and where it stands; CC0 1.0 the names in the game are invented."
      },
      {
        "name": "NYC Open Data: kerbs, elevation points, tax lots, street tree census, ramps",
        "url": "https://opendata.cityofnewyork.us/",
        "creator": "City of New York",
        "license": "Open data",
        "notes": "Kerb lines, ground heights, years, storeys and uses of buildings, trees by kind and size; the lie of the land in the opening's picture; where each tree stands and what kind it is, for the view from far off."
      },
      {
        "name": "Designation reports",
        "url": "https://www.nyc.gov/site/lpc/designations/designation-reports.page",
        "creator": "NYC Landmarks Preservation Commission",
        "license": "Public record",
        "notes": "Facts about single buildings: year, storeys, materials."
      },
      {
        "name": "National Agriculture Imagery Program",
        "url": "https://naip-usdaonline.hub.arcgis.com/",
        "creator": "USDA Farm Service Agency",
        "license": "Public domain",
        "notes": "One roof colour a building, read from aerial pictures; the city and its shores from the air, cut into sheets, with haze and deep shade taken out; split into brightness and hue; the game's own view of the city from above, as a picture."
      },
      {
        "name": "Shuttle Radar Topography Mission",
        "url": "https://www.usgs.gov/centers/eros",
        "creator": "USGS and NASA",
        "license": "Public domain",
        "notes": "Height of the land on the far shores."
      },
      {
        "name": "Subway entrances",
        "url": "https://www.mta.info/developers",
        "creator": "Metropolitan Transportation Authority",
        "license": "MTA open data",
        "notes": "Positions and station names; no marks."
      },
      {
        "name": "Bike share stations",
        "url": "https://ride.citibikenyc.com/data-sharing-policy",
        "creator": "Lyft Bikes and Scooters, LLC",
        "license": "Bikeshare data licence",
        "notes": "Names, sizes and places of the docks, in a table of their own; some moved a little to stand clear."
      },
      {
        "name": "Sentinel-2 pictures of the land around the city",
        "url": "https://huggingface.co/datasets/catpereira/us-s2-alphaearth",
        "creator": "catpereira, contains modified Copernicus Sentinel data 2024– 2025",
        "license": "CC BY 4.0",
        "notes": "Seen only in the videos. Put together, tone of the one with the detail of the other, water cut out."
      }
    ],
    "badge": "Reference Catalog"
  },
  {
    "id": "skies",
    "title": "2. Skies",
    "description": "Photographed equirectangular skies used to light the streets.",
    "items": [
      {
        "name": "Poly Haven",
        "url": "https://polyhaven.com/",
        "creator": "Greg Zaal; Jarod Guest",
        "license": "CC0 1.0",
        "notes": "kiara 3 morning (Greg Zaal) and kloofendal 48d partly cloudy puresky (Greg Zaal & Jarod Guest). Cropped, resized and evened out."
      }
    ],
    "badge": "Reference Catalog"
  },
  {
    "id": "surfaces",
    "title": "3. Surfaces (Textures & PBR Materials)",
    "description": "Brick, stone, asphalt, plaster, bark and leaf PBR material libraries from real photographs.",
    "items": [
      {
        "name": "ambientCG",
        "url": "https://ambientcg.com/",
        "creator": "Lennart Demes",
        "license": "CC0 1.0",
        "notes": "Asphalt015, Asphalt022, Asphalt023S, Asphalt030, Asphalt031, AsphaltDamageSet001, Bark001, Bark002, Bark004, Bark007, Bark009, Bark010, Bark011, Bricks025, Bricks051, Bricks059, Bricks075A, Cardboard002, Cardboard004, Carpet012, Carpet014, Carpet015, Carpet016, Concrete016, Concrete034, Concrete037, Concrete040, Concrete045, Cork003, DiamondPlate003, Fabric019, Fabric030, Fabric036, Fabric045, Fabric062, Granite002A, Grass004, Gravel022, Gravel035, Gravel040, Gravel041, Ground023, Ground037, Ground048, Ground054, Ground067, Ground071, LeafSet002, LeafSet004, LeafSet006, LeafSet007, LeafSet008, LeafSet010, LeafSet011, LeafSet012, LeafSet014, LeafSet015, LeafSet017, LeafSet019, LeafSet021, LeafSet027, LeafSet028, Leather020, Leather026, Leather032, Marble001, Marble005, Marble014, Marble016, Metal009, Metal037, Metal038, Metal058C, OfficeCeiling001, PaintedBricks004, PaintedMetal006, PaintedMetal011, PaintedPlaster011, PaintedPlaster012, PaintedPlaster017, PaintedWood009A, Paper003, PavingStones042, PavingStones092, PavingStones115A, PavingStones115B, PavingStones119, PavingStones129, Planks004, Planks008, Plaster001, Plaster003, Rock032, Rock034, Rock051, Rubber004, Rust007, Rust008, Rust010, ScatteredLeaves001, SurfaceImperfections003, SurfaceImperfections015, SurfaceImperfections016, Terrazzo003, Terrazzo005, Tiles002, Tiles011, Tiles012, Tiles029, Tiles032, Tiles058, Tiles062, Tiles071, Tiles128B, Tiles133A, Wallpaper001A, Wicker001, Wicker011A, Wood022, Wood026, Wood027, Wood048, Wood051, Wood063, Wood066, Wood067, Wood091B, WoodChips001, WoodFloor016, WoodFloor034, WoodFloor039, WoodFloor040, WoodFloor041, WoodFloor043. (Evened out, resized and joined into sheets.)"
      },
      {
        "name": "Poly Haven",
        "url": "https://polyhaven.com/",
        "creator": "Poly Haven / Rob Tuytel, Jan Burghardt, Dimitrios Savva, Dario Barresi, Charlotte Baglioni, eye- candy.xyz",
        "license": "CC0 1.0",
        "notes": "adams place bridge, aerial asphalt 1, asphalt 2 (Rob Tuytel), asphalt 4, asphalt floor (eye-candy.xyz), autumn park, brick wall 6 (Jan Burghardt), brick wall 2 (Dimitrios Savva), canary wharf, church bricks 3 (Rob Tuytel), cobblestone floor 8, concrete floor, concrete floor worn 1, concrete wall 8 (Dario Barresi & Charlotte Baglioni), factory brick (Rob Tuytel), green metal rust (Rob Tuytel), grey plaster 3 (Rob Tuytel), hexagonal concrete paving, kloppenheim 6, konigsallee, leadenhall market, marble 1 (Rob Tuytel), old bus depot, old tree in city park, palermo sidewalk, palermo square, paul lobe haus, pavement 3, piazza bologni, potsdamer platz, red brick 3 (Rob Tuytel), red bricks 4 (Rob Tuytel), rock wall 8, sandstone blocks 8 (Rob Tuytel), scuffed cement, small rural road, square cobblestone, syferfontein 1d clear, urban alley 1, urban courtyard, urban street 1, urban street 4, wide street 1, wood planks grey. (Evened out, resized and joined into sheets.)"
      },
      {
        "name": "ShareTextures",
        "url": "https://www.sharetextures.com/",
        "creator": "ShareTextures",
        "license": "CC0 1.0",
        "notes": "Seen only in the videos. Colour over its mean, slopes, height and roughness in one picture; worn asphalt, evened out and woven with another."
      }
    ],
    "badge": "Reference Catalog"
  },
  {
    "id": "props",
    "title": "4. Things in the Street (Props & Scans)",
    "description": "Urban prop scans referenced from the Bike Around NYC catalog.",
    "items": [
      {
        "name": "American fire hydrant",
        "url": "https://sketchfab.com/3d-models/d021f42ea8c44afe9c90655beaa36d89",
        "creator": "Fayruso",
        "license": "CC BY 4.0",
        "notes": "One of two hydrants, made lighter; lettering removed, a second one painted black and aluminium."
      },
      {
        "name": "Angel Toowong Cemetery",
        "url": "https://sketchfab.com/3d-models/acd4b0c05caf458891ff98c686a52ea8",
        "creator": "ajwatson82",
        "license": "CC BY 4.0",
        "notes": "Seen only in the videos. Cut and thinned, flattened into reliefs."
      },
      {
        "name": "Eagle",
        "url": "https://sketchfab.com/3d-models/96f3200230f3462cad010ba03880e1f3",
        "creator": "alto_scan",
        "license": "CC BY 4.0",
        "notes": "Seen only in the videos. Cut and thinned."
      },
      {
        "name": "Estàtua cuirassada, MNAT 7582",
        "url": "https://sketchfab.com/3d-models/7220b42eb1ac4eababdd369276da82b8",
        "creator": "mnattgn",
        "license": "CC BY 4.0",
        "notes": "Seen only in the videos. Cut and thinned, flattened into the trophies of the arch."
      },
      {
        "name": "George Washington by Jean- Antoine Houdon",
        "url": "https://sketchfab.com/3d-models/c5f60baffe534f0190b00cd74315e990",
        "creator": "jerryfisher",
        "license": "CC BY 4.0",
        "notes": "Seen only in the videos. Cut and thinned."
      },
      {
        "name": "Green City Trash Can",
        "url": "https://sketchfab.com/3d-models/c5d23e21daef4fc2a62704149f5f9af6",
        "creator": "Raffey",
        "license": "CC BY 4.0",
        "notes": "Made lighter; label plates taken off."
      },
      {
        "name": "Large Mailbox",
        "url": "https://sketchfab.com/3d-models/d3efdb58cce44aa78446f8c620e49738",
        "creator": "Raffey",
        "license": "CC BY 4.0",
        "notes": "Made lighter; lettering and scribbles painted out."
      },
      {
        "name": "Winged Victory of Samothrace",
        "url": "https://sketchfab.com/3d-models/e638978bc8e2494a9b5aa513312f70f7",
        "creator": "keiko60645",
        "license": "CC BY 4.0",
        "notes": "Seen only in the videos. Cut and thinned, given a head and a trumpet, flattened into the reliefs of the arch."
      }
    ],
    "badge": "Reference Catalog"
  },
  {
    "id": "vehicles",
    "title": "5. Cars, Vans and Trucks",
    "description": "Vehicle scans with badges, plates and marks removed in the reference catalog.",
    "items": [
      {
        "name": "'90 Light Commercial Truck - Low poly model",
        "url": "https://sketchfab.com/3d-models/663a0953c038434a918cb85725c88ffa",
        "creator": "DanielZhabotinsky",
        "license": "CC BY 4.0",
        "notes": "Badges, plates and cabin taken out, resized and thinned."
      },
      {
        "name": "American pickup truck",
        "url": "https://sketchfab.com/3d-models/2a3afc6780614a819fb575fee959b3ab",
        "creator": "local.yany",
        "license": "CC BY 4.0",
        "notes": "Seen only in the videos."
      },
      {
        "name": "Chevrolet Impala 2009 Sedan (Old)",
        "url": "https://sketchfab.com/3d-models/35a1d4c543174abab8ae05a49612bdd3",
        "creator": "MACULTARTS",
        "license": "CC BY 4.0",
        "notes": "Seen only in the videos."
      },
      {
        "name": "Dhl delivery van",
        "url": "https://sketchfab.com/3d-models/6f952a34d1f44905af42c803cba2805f",
        "creator": "movartD",
        "license": "CC BY 4.0",
        "notes": "Seen only in the videos."
      },
      {
        "name": "Fourd conFusion (Hatchback) WIP",
        "url": "https://sketchfab.com/3d-models/87e10ab19f4c461ab1251dc40e4916d2",
        "creator": "blendffnike",
        "license": "CC BY 4.0",
        "notes": "Seen only in the videos."
      },
      {
        "name": "Generic civil service vehicles pack",
        "url": "https://sketchfab.com/3d-models/8ff2a13f30914932a70c7950cfa58465",
        "creator": "comrade1280",
        "license": "CC BY 4.0",
        "notes": "Eight of twelve: lettering taken off, some repainted, resized, thinned."
      },
      {
        "name": "Generic passenger car pack",
        "url": "https://sketchfab.com/3d-models/20f9af9b8a404d5cb022ac6fe87f21f5",
        "creator": "comrade1280",
        "license": "CC BY 4.0",
        "notes": "Eight of ten cars: paint made changeable, resized, thinned, number plates added."
      },
      {
        "name": "Police car SUV",
        "url": "https://sketchfab.com/3d-models/3c00056ec42b4552804fe5f4e5af768f",
        "creator": "GrantLarcenie",
        "license": "CC BY 4.0",
        "notes": "Seen only in the videos. Turned into a plain family car: lettering, badges, bars and roof lights taken off, new materials."
      },
      {
        "name": "SAAB 9-5 blue sedan of 1997-2001",
        "url": "https://sketchfab.com/3d-models/4db0bcbc183a452eb3ef692cce2fe36f",
        "creator": "blendffnike",
        "license": "CC BY 4.0",
        "notes": "Seen only in the videos."
      },
      {
        "name": "Sedan car covered with a gray car cloth 3D scan",
        "url": "https://sketchfab.com/3d-models/5818270ead0649498ab6120604b19f7f",
        "creator": "albentan2012",
        "license": "CC BY 4.0",
        "notes": "Thinned, greyed and resized."
      },
      {
        "name": "Suv Car",
        "url": "https://sketchfab.com/3d-models/a8cb5f05f13341af8b1cfc0958f88260",
        "creator": "appsnation.co",
        "license": "CC BY 4.0",
        "notes": "Seen only in the videos."
      },
      {
        "name": "Volkswagen van T6",
        "url": "https://sketchfab.com/3d-models/b36c0e9bf97b479f9193cce337f4d4c2",
        "creator": "IrisProcess",
        "license": "CC BY 4.0",
        "notes": "Seen only in the videos."
      },
      {
        "name": "Volvo S90 Recharge (Free)",
        "url": "https://sketchfab.com/3d-models/9462b07c10244fd4a28d86846dc9e3a9",
        "creator": "lazercar",
        "license": "CC BY 4.0",
        "notes": "Seen only in the videos. Badges, lettering and plates taken off, new materials, resized, partly thinned; seats, dashboard and wheel thinned."
      }
    ],
    "badge": "Reference Catalog"
  },
  {
    "id": "food",
    "title": "6. Food",
    "description": "Photogrammetry food scans rendered for storefront adverts and menus in the reference catalog.",
    "items": [
      {
        "name": "Apple",
        "url": "https://sketchfab.com/3d-models/152ca55383b2491e816f5ed5ac127677",
        "creator": "fredfroehlich",
        "license": "CC BY 4.0",
        "notes": "Standard menu/advert processing."
      },
      {
        "name": "Bagel",
        "url": "https://sketchfab.com/3d-models/eb3ff9a63a554526bab6318a1ef28706",
        "creator": "cyro",
        "license": "CC BY 4.0",
        "notes": "Standard menu/advert processing."
      },
      {
        "name": "Chocolate Chip Muffin",
        "url": "https://sketchfab.com/3d-models/ef68b3d335d945929ba9746b64f178d6",
        "creator": "terrielsimmons",
        "license": "CC BY 4.0",
        "notes": "Cut down to a few hundred triangles; rendered for menus."
      },
      {
        "name": "Cookie",
        "url": "https://sketchfab.com/3d-models/7e8ae4ada87f4bf498e1979a1231cf90",
        "creator": "Baton72",
        "license": "CC BY 4.0",
        "notes": "Standard menu/advert processing."
      },
      {
        "name": "Doughnut photogrammetry",
        "url": "https://sketchfab.com/3d-models/b4d50597ef97453fbae92d276ba2de4a",
        "creator": "BWilkinson",
        "license": "CC BY 4.0",
        "notes": "Standard menu/advert processing."
      },
      {
        "name": "Homemade pizza",
        "url": "https://sketchfab.com/3d-models/0e6df6c6ca5a4140b5ace6a957046ce9",
        "creator": "christophe.bougere",
        "license": "CC BY 4.0",
        "notes": "Rendered from above and aslant, for pies and menus."
      },
      {
        "name": "Loaf of Bread, Lowpoly (Agisoft Photoscan)",
        "url": "https://sketchfab.com/3d-models/0d4da3e22a004645b2df75cf80601fc9",
        "creator": "thomascswalker",
        "license": "CC BY 4.0",
        "notes": "Cut down to a few hundred triangles; rendered for menus."
      },
      {
        "name": "Photo Scan Muffin - Low Tria",
        "url": "https://sketchfab.com/3d-models/beac0847c065485b96c383979bad3efe",
        "creator": "Horton",
        "license": "CC BY 4.0",
        "notes": "Cut down to a few hundred triangles; rendered for menus."
      },
      {
        "name": "Pizza",
        "url": "https://sketchfab.com/3d-models/3356144cda7f4b10a38231b06d9df544",
        "creator": "bjarque",
        "license": "CC BY 4.0",
        "notes": "Photographed in a virtual studio for an advert; rendered from above and aslant."
      },
      {
        "name": "Pizza \"BigBoss\" Pancho",
        "url": "https://sketchfab.com/3d-models/29832125251a44939fae1a21a3288f88",
        "creator": "ponomarovmax",
        "license": "CC BY 4.0",
        "notes": "Rendered from above and aslant, for pies and menus."
      },
      {
        "name": "Pizza! #3DST6",
        "url": "https://sketchfab.com/3d-models/5b72a76136d547bf9789db41ac2323e2",
        "creator": "vtsst",
        "license": "CC BY 4.0",
        "notes": "Rendered from above and aslant, for pies and menus."
      },
      {
        "name": "Sub Mid Poly",
        "url": "https://sketchfab.com/3d-models/a075f9b382f24e4e85363a3af97fe0a9",
        "creator": "sdimaging",
        "license": "CC BY 4.0",
        "notes": "Standard menu/advert processing."
      },
      {
        "name": "Tangerine",
        "url": "https://sketchfab.com/3d-models/86c9057e2b78440ab78b66ec4cb5d41f",
        "creator": "Jameswest",
        "license": "CC BY 4.0",
        "notes": "Standard menu/advert processing."
      }
    ],
    "badge": "Reference Catalog"
  },
  {
    "id": "animals",
    "title": "7. Animals",
    "description": "Animated animal scans referenced from the catalog.",
    "items": [
      {
        "name": "Dog rigged",
        "url": "https://sketchfab.com/3d-models/c421cc55801544d1b40d30478fb9d88f",
        "creator": "Nyilonelycompany",
        "license": "CC BY 4.0",
        "notes": "Simplified, colour baked to its corners, a walk made for it, other coats and sizes; photographed in a virtual studio for an advert."
      },
      {
        "name": "Rock Pigeon - Columba livia",
        "url": "https://sketchfab.com/3d-models/12fac1c431644b7f9480079636aee332",
        "creator": "MooreLab",
        "license": "CC BY 4.0",
        "notes": "Seen only in the videos. Bent to stand, coloured, wings and legs modelled."
      }
    ],
    "badge": "Reference Catalog"
  },
  {
    "id": "people",
    "title": "8. People (Rider & Passers-by)",
    "description": "Rider scan and MakeHuman / self-scan pedestrian references.",
    "items": [
      {
        "name": "3D Scan",
        "url": "https://sketchfab.com/3d-models/06e53d28f19047cb9f3c55bc0afcb41a",
        "creator": "klickup",
        "license": "CC BY 4.0",
        "notes": "Seen only in the videos. Self-scan; head fitted to dressed body, recoloured, simplified, given joints."
      },
      {
        "name": "Aaron",
        "url": "https://sketchfab.com/3d-models/224fdbc958cf4afe8f2fc60c9a32fd24",
        "creator": "bisp",
        "license": "CC BY 4.0",
        "notes": "Seen only in the videos. Fitted to common skeleton, made-up colours, trade marks removed."
      },
      {
        "name": "Ahmed Rickann",
        "url": "https://sketchfab.com/3d-models/04ca8d9cb2dc4d69b9dc8ac01759258a",
        "creator": "KidpaddleetcieGlin",
        "license": "CC BY 4.0",
        "notes": "Skin from MakeHuman's own set, laid over heads of our own making."
      },
      {
        "name": "Anny, with the body data of MakeHuman",
        "url": "https://github.com/naver/anny",
        "creator": "NAVER, the MakeHuman community",
        "license": "Apache 2.0 CC0 1.0",
        "notes": "Eleven heads of people who do not exist, shaped from base body, dressed with skins and hair, simplified, given joints."
      },
      {
        "name": "Ballerine in coppia",
        "url": "https://sketchfab.com/3d-models/c9a9d012dbef4bb1837e51d979d27d0a",
        "creator": "fantascrivendo",
        "license": "CC BY 4.0",
        "notes": "Skin from MakeHuman's own set, laid over heads of our own making."
      },
      {
        "name": "Black Business Man",
        "url": "https://sketchfab.com/3d-models/bf6bfa7fb5b34b97b8eb790288461d0f",
        "creator": "bydabeats",
        "license": "CC BY 4.0",
        "notes": "Skin from MakeHuman's own set, laid over heads of our own making."
      },
      {
        "name": "Eric Neuman Doob / High Fidelity Avatar",
        "url": "https://sketchfab.com/3d-models/c30b13c1de1144308c6767b9c95fa276",
        "creator": "eric_neuman",
        "license": "CC BY 4.0",
        "notes": "Seen only in the videos. Self-scan of a head, fitted to dressed body, simplified, unwrapped anew, given joints."
      },
      {
        "name": "Jan Bidner",
        "url": "https://sketchfab.com/3d-models/a3dc501bae8c4c8ebfcaeada22fd8ace",
        "creator": "Jan.Bidner",
        "license": "CC BY 4.0",
        "notes": "Seen only in the videos. Self-scan of a whole person; head fitted to dressed body, simplified, unwrapped anew, given joints."
      },
      {
        "name": "Luis In 3D",
        "url": "https://sketchfab.com/3d-models/27f075887cc6448f9b0330fd289d670f",
        "creator": "Luis Zanforlin (lgomeszanforlin)",
        "license": "CC BY 4.0",
        "notes": "Seen only in the videos. Self-scan of a whole person; head fitted to dressed body, simplified, unwrapped anew, given joints."
      },
      {
        "name": "Makehuman Pajamas Girl Mocap Animation",
        "url": "https://sketchfab.com/3d-models/55d0e6fa4f904d3384c64acd5567397e",
        "creator": "archivednwyprofile",
        "license": "CC BY 4.0",
        "notes": "Skin from MakeHuman's own set, laid over heads of our own making."
      },
      {
        "name": "Me",
        "url": "https://sketchfab.com/3d-models/3f3debdf84514a99a0b1e821459dbe65",
        "creator": "miriba",
        "license": "CC BY 4.0",
        "notes": "Seen only in the videos. Self-scan of a whole person; head fitted to dressed body, simplified, unwrapped anew, given joints."
      },
      {
        "name": "Mesopotamian t pose",
        "url": "https://sketchfab.com/3d-models/a92cff1f383545f3abceed2f1f411991",
        "creator": "tguh.permadi",
        "license": "CC BY 4.0",
        "notes": "Curly hair, eyebrows and eyes from MakeHuman's set, fitted to heads of our own making, recoloured, simplified."
      },
      {
        "name": "Michał 3D - Photoscanned human face",
        "url": "https://sketchfab.com/3d-models/c49a92f2bd6c4ec0a488bdc0e381d31c",
        "creator": "Enlil Scan (enlil.scan)",
        "license": "CC BY 4.0",
        "notes": "Seen only in the videos. Self-scan of a head, fitted to dressed body, simplified, unwrapped anew, given joints."
      },
      {
        "name": "Photogrammetry_myself",
        "url": "https://sketchfab.com/3d-models/3c019f27151446bdaab63b1727e04d2e",
        "creator": "carlo.travaglio",
        "license": "CC BY 4.0",
        "notes": "Seen only in the videos. Self-scan; head fitted to dressed body, recoloured, simplified, given joints."
      },
      {
        "name": "Plant A Plant",
        "url": "https://sketchfab.com/3d-models/097469ef1d194e45804510db5c885970",
        "creator": "Benedikt.Eickhoff",
        "license": "CC BY 4.0",
        "notes": "Skin from MakeHuman's own set, laid over a head of our own making."
      },
      {
        "name": "Rastaman (jamaican singer)",
        "url": "https://sketchfab.com/3d-models/d27b5fcd41db44eab24efd1c79d9b0da",
        "creator": "mayantique",
        "license": "CC BY 4.0",
        "notes": "Braids, narrowed and fitted to a head of our own making, recoloured, simplified."
      },
      {
        "name": "Redhead Makehuman Character with PBR Textures",
        "url": "https://sketchfab.com/3d-models/9182e0209537438690ce86b8bede946b",
        "creator": "gluttonia (mertbbicak)",
        "license": "CC BY 4.0",
        "notes": "Hair from MakeHuman's set, fitted to a head of our own making, recoloured, simplified."
      },
      {
        "name": "Rigged T-Pose Human Male w 50 Face Blendshapes",
        "url": "https://sketchfab.com/3d-models/cc7e4596bcd145208a6992c757854c07",
        "creator": "Mike Alger, scanned by Doob, rigged by High Fidelity",
        "license": "CC BY 4.0",
        "notes": "The rider: grown by 2%, hands closed round grips, new skeleton/weights, gloves, hair and cloth reworked, colours changed."
      },
      {
        "name": "Roncho",
        "url": "https://sketchfab.com/3d-models/bb4a7096cea549ffa43cba7ca6ce7a83",
        "creator": "ronchoqa",
        "license": "CC BY 4.0",
        "notes": "Fitted to passers-by, marks removed, brightness matched, simplified, given joints."
      },
      {
        "name": "Self Portrait Nov2022",
        "url": "https://sketchfab.com/3d-models/b60f21db5f354c32af4d3e370a296491",
        "creator": "Artessa (artessa)",
        "license": "CC BY 4.0",
        "notes": "Seen only in the videos. Self-scan of a head, fitted to dressed body, simplified, unwrapped anew, given joints."
      },
      {
        "name": "Sodier 01",
        "url": "https://sketchfab.com/3d-models/24396769e3e74dbf8848117ee29fc0d9",
        "creator": "cleisonctga",
        "license": "CC BY 4.0",
        "notes": "Cap and short hair, fitted to heads of our own making, recoloured, simplified."
      },
      {
        "name": "Superfly",
        "url": "https://sketchfab.com/3d-models/5036462a7dfc408fa4f3cc92e07a5aa5",
        "creator": "Eva.Kraai",
        "license": "CC BY 4.0",
        "notes": "Short hair, eyebrows and lashes from MakeHuman's set, fitted, recoloured, simplified."
      },
      {
        "name": "Sveta",
        "url": "https://sketchfab.com/3d-models/7aec5e8dae5c4e18b36446432c2d91f5",
        "creator": "svetagolubeva",
        "license": "CC BY 4.0",
        "notes": "Seen only in the videos. Self-scan of a head, fitted to dressed body, simplified, unwrapped anew, given joints."
      }
    ],
    "badge": "Reference Catalog"
  },
  {
    "id": "clothes",
    "title": "9. Clothes and Hair",
    "description": "Clothing, accessories, and hair scans referenced from the catalog.",
    "items": [
      {
        "name": "Backpack (photogrammetry)",
        "url": "https://sketchfab.com/3d-models/d4b6b11d41ea401e98384401df735c12",
        "creator": "SmallpolyArt",
        "license": "CC BY 4.0",
        "notes": "Photographed in virtual studio for advert."
      },
      {
        "name": "Bicycle Helmet",
        "url": "https://sketchfab.com/3d-models/b8cd664ad39b47f48754a052779ee9ed",
        "creator": "WA7KVI",
        "license": "CC BY 4.0",
        "notes": "Photographed in virtual studio for advert."
      },
      {
        "name": "Black jacket coat",
        "url": "https://sketchfab.com/3d-models/2181e25803164fd690c0debb4d4f391a",
        "creator": "Style3D CG (Style3DMeta)",
        "license": "CC BY 4.0",
        "notes": "Jacket fitted to passers-by, marks removed, recoloured, simplified, given joints."
      },
      {
        "name": "Black Knit Beanie",
        "url": "https://sketchfab.com/3d-models/edb7f2c044b64d5da40484495239fee3",
        "creator": "arkify",
        "license": "CC BY 4.0",
        "notes": "Knit hat fitted to passers-by, marks removed, recoloured, simplified, given joints."
      },
      {
        "name": "Black simple outfit",
        "url": "https://sketchfab.com/3d-models/606416bf37b947e3890fcd1c16e70b8f",
        "creator": "Style3D CG (Style3DMeta)",
        "license": "CC BY 4.0",
        "notes": "Seen only in videos. Jumper/trousers fitted to scanned people, recoloured, simplified, given joints."
      },
      {
        "name": "Black white matching tank and pants tracksuit",
        "url": "https://sketchfab.com/3d-models/bd52e9e6b01042acbddf0ce86cbcc5ff",
        "creator": "Style3D CG (Style3DMeta)",
        "license": "CC BY 4.0",
        "notes": "Trousers and shoes fitted to passers-by, marks removed, recoloured, simplified, given joints."
      },
      {
        "name": "Brown outwear",
        "url": "https://sketchfab.com/3d-models/574561446eff4fb0a6746fe931662dd3",
        "creator": "Style3D CG (Style3DMeta)",
        "license": "CC BY 4.0",
        "notes": "Long coat fitted to passers-by and scanned people, marks removed, recoloured, simplified, given joints."
      },
      {
        "name": "Dark gray vest pleated long skirt suit",
        "url": "https://sketchfab.com/3d-models/ce3cdab5e6034aeda9f3ddf7a2456ecf",
        "creator": "Style3D CG (Style3DMeta)",
        "license": "CC BY 4.0",
        "notes": "Skirt fitted to passers-by, marks removed, recoloured, simplified, given joints."
      },
      {
        "name": "Farmer Worksuit FREE 3D MODEL",
        "url": "https://sketchfab.com/3d-models/06ef6cfe922c45bf865045c6ad04e623",
        "creator": "free3dmodels",
        "license": "CC BY 4.0",
        "notes": "Skin from MakeHuman's set, laid over heads of our own making."
      },
      {
        "name": "Jacket Coat",
        "url": "https://sketchfab.com/3d-models/df3ad1c552794e31bd590265135af614",
        "creator": "Style3D CG (Style3DMeta)",
        "license": "CC BY 4.0",
        "notes": "Jacket fitted to passers-by, marks removed, recoloured, simplified, given joints."
      },
      {
        "name": "Khaki woven symmetrical loose jacket",
        "url": "https://sketchfab.com/3d-models/491211137ebc4a21b014e1b3cddc455d",
        "creator": "Style3D CG (Style3DMeta)",
        "license": "CC BY 4.0",
        "notes": "Jacket fitted to passers-by, marks removed, recoloured, simplified, given joints."
      },
      {
        "name": "Knitted Hooded Short Sweater/ hoodie",
        "url": "https://sketchfab.com/3d-models/9abfb22e16564d4587bb8dbbc7a61de3",
        "creator": "Style3D CG (Style3DMeta)",
        "license": "CC BY 4.0",
        "notes": "Advert photo; hooded sweater fitted to passers-by, marks removed, recoloured, simplified, given joints."
      },
      {
        "name": "Leather driving gloves - 3D Scan",
        "url": "https://sketchfab.com/3d-models/e47dd2b1c075455e85962ccc8330170e",
        "creator": "EveBatStudios",
        "license": "CC BY 4.0",
        "notes": "Photographed in virtual studio for advert."
      },
      {
        "name": "Leather Jacket by Patrick Murray",
        "url": "https://sketchfab.com/3d-models/8f9de2ea0e2349ddbc86ca1fde1a029b",
        "creator": "Patrick Murray (PMichaelMurray)",
        "license": "CC BY 4.0",
        "notes": "Photographed in virtual studio for advert."
      },
      {
        "name": "Man Black Business Suit",
        "url": "https://sketchfab.com/3d-models/7a669a06fb954d459985ccaa98672177",
        "creator": "Style3D CG (Style3DMeta)",
        "license": "CC BY 4.0",
        "notes": "Suit and trousers fitted to passers-by and scanned people, marks removed, recoloured, simplified, given joints."
      },
      {
        "name": "PB135 Shoe Low",
        "url": "https://sketchfab.com/3d-models/1ed333dc22e74cf6b4aeb2c9dabd469c",
        "creator": "scanimate.io",
        "license": "CC BY 4.0",
        "notes": "Shoes fitted to passers-by and scanned people, marks removed, recoloured, simplified, given joints."
      },
      {
        "name": "PB158 Sneaker Low",
        "url": "https://sketchfab.com/3d-models/d1bb68aebb1b4532b026d8eb824d4c15",
        "creator": "scanimate.io",
        "license": "CC BY 4.0",
        "notes": "Advert photo; shoes fitted to passers-by and scanned people, marks removed, recoloured, simplified, given joints."
      },
      {
        "name": "PB170 Sneaker Low",
        "url": "https://sketchfab.com/3d-models/8a3a89158bff4d65813d5fe5607c5d14",
        "creator": "scanimate.io",
        "license": "CC BY 4.0",
        "notes": "Photographed in virtual studio for advert."
      },
      {
        "name": "Purple Down Coat",
        "url": "https://sketchfab.com/3d-models/482f2f6b0724424093a958cbcb65ca2c",
        "creator": "Style3D CG (Style3DMeta)",
        "license": "CC BY 4.0",
        "notes": "Advert photo; quilted coat/jacket fitted to passers-by and scanned people, marks removed, recoloured, simplified, given joints."
      },
      {
        "name": "Realistic Human Eye",
        "url": "https://sketchfab.com/3d-models/417cbd1aac554ea189966250b784ab6f",
        "creator": "Dessen",
        "license": "CC BY 4.0",
        "notes": "Only the iris, recoloured; photographed in a virtual studio for an advert."
      },
      {
        "name": "Red and black plaid Christmas suit",
        "url": "https://sketchfab.com/3d-models/13ab49e2d1d2416ba84497cdaf08c44d",
        "creator": "Style3D CG (Style3DMeta)",
        "license": "CC BY 4.0",
        "notes": "Figure/clothes fitted to passers-by; hands fitted to scanned people; marks removed, recoloured, simplified, given joints."
      },
      {
        "name": "Shirt sweater jeans suit",
        "url": "https://sketchfab.com/3d-models/aa3e0287c2a44f448cdfefa098542a56",
        "creator": "Style3D CG (Style3DMeta)",
        "license": "CC BY 4.0",
        "notes": "Jeans fitted to passers-by, marks removed, recoloured, simplified, given joints."
      },
      {
        "name": "Sweatshirt and jacket and workwear pants",
        "url": "https://sketchfab.com/3d-models/ceabc26ccd8a48ed9dea753c6f7bcd2e",
        "creator": "Style3D CG (Style3DMeta)",
        "license": "CC BY 4.0",
        "notes": "Jacket/sweatshirt/trousers fitted to passers-by and scanned people, marks removed, recoloured, simplified, given joints."
      }
    ],
    "badge": "Reference Catalog"
  },
  {
    "id": "movement",
    "title": "10. Movement (Motion Capture)",
    "description": "Open motion-capture datasets for pedestrian locomotion.",
    "items": [
      {
        "name": "100STYLE",
        "url": "https://www.ianxmason.com/100style/",
        "creator": "Ian Mason, Sebastian Starke and Taku Komura",
        "license": "CC BY 4.0",
        "notes": "Cut to loops and fitted to passers-by; some poses made by hand from it."
      },
      {
        "name": "RoboMoCap",
        "url": "https://huggingface.co/datasets/bitrobot/robomocap",
        "creator": "Mayur Deshmukh, Aaron Tung, Junyi Li, Nikash Bhardwaj, Ademi Adeniji, Vincent Liu, Michael Cho and Jiafei Duan (BitRobot)",
        "license": "CC BY 4.0",
        "notes": "Cut to the moments used, 30 frames a second, joints as turns."
      }
    ],
    "badge": "Reference Catalog"
  },
  {
    "id": "sounds",
    "title": "11. Sounds (Audio Effects & Ambience)",
    "description": "All 108 Freesound recordings from the reference attribution catalog. Bike Delhi NCR synthesizes live cycling audio procedurally via Web Audio API (`src/audio/DelhiSoundscape.ts`).",
    "items": [
      {
        "name": "2000 Nissan Maxima Car Horn",
        "creator": "jmpeeples",
        "license": "CC0 1.0",
        "url": "https://freesound.org/s/331540/"
      },
      {
        "name": "2006 Escape Hybrid Horn Honk Long",
        "creator": "DomainHunter",
        "license": "CC BY 3.0",
        "url": "https://freesound.org/s/378106/"
      },
      {
        "name": "2006 Escape Hybrid Impatient Honks",
        "creator": "DomainHunter",
        "license": "CC BY 3.0",
        "url": "https://freesound.org/s/378105/"
      },
      {
        "name": "2009 Silverado Horn Honk 15 feet",
        "creator": "DomainHunter",
        "license": "CC BY 3.0",
        "url": "https://freesound.org/s/377249/"
      },
      {
        "name": "2010 Corolla Horn",
        "creator": "DomainHunter",
        "license": "CC BY 3.0",
        "url": "https://freesound.org/s/381775/"
      },
      {
        "name": "2012 Camry 2200rpm",
        "creator": "DomainHunter",
        "license": "CC BY 3.0",
        "url": "https://freesound.org/s/370320/"
      },
      {
        "name": "2013 Dodge Charger Car Horn",
        "creator": "jmpeeples",
        "license": "CC0 1.0",
        "url": "https://freesound.org/s/331542/"
      },
      {
        "name": "2017 Sonata Hybrid Horn",
        "creator": "DomainHunter",
        "license": "CC BY 3.0",
        "url": "https://freesound.org/s/381774/"
      },
      {
        "name": "110705_14 (3) car horn, 120213_01 car horn (3), 120216_02 car horn with vehicle noise (4)",
        "creator": "toiletrolltube",
        "license": "CC0 1.0"
      },
      {
        "name": "120307_ManhattanWide01, 120308_Manhattan59th01, 120308_NYTbldg01, 120308_NYTbldg02, 120308_NYTbldg06n, 120308_TimesSquareOp02",
        "creator": "blaukreuz",
        "license": "CC0 1.0"
      },
      {
        "name": "20060402.pigeon",
        "creator": "dobroide",
        "license": "CC BY 4.0"
      },
      {
        "name": "Air conditioning 1, Bells Bong",
        "creator": "freemaster2",
        "license": "CC BY 4.0 / CC0 1.0"
      },
      {
        "name": "AMB_Siren_Police_Misc_Stationary_001, MISC_Police_Siren_Various_Stationary_001, MISC_Police_Siren_Wailer_Static_001",
        "creator": "conleec",
        "license": "CC0 1.0"
      },
      {
        "name": "Appliance - refrigerator running",
        "creator": "jodybruchon",
        "license": "CC0 1.0"
      },
      {
        "name": "Auto horn honk annoyed echo Gaza 2016",
        "creator": "kyles",
        "license": "CC0 1.0"
      },
      {
        "name": "Ball dropping on bench",
        "creator": "casemundy",
        "license": "CC0 1.0"
      },
      {
        "name": "Bamboo Swing, A3, Construction, Jackhammer Excavator, A, Hammering Nails, Close, A, Horse Whinny, Close, A",
        "creator": "InspectorJ (www.jshaw.co.uk) of Freesound.org",
        "license": "CC BY 3.0 / CC BY 4.0 / CC0 1.0"
      },
      {
        "name": "Bathroom_Tiles-Handled-03",
        "creator": "D W",
        "license": "CC BY 4.0"
      },
      {
        "name": "Beating wings of a pigeon",
        "creator": "gerardcatala",
        "license": "CC0 1.0"
      },
      {
        "name": "Bell Ring",
        "creator": "qubodup",
        "license": "CC0 1.0"
      },
      {
        "name": "Bicycle_Bell_from_BikeKitchen_Augsburg_09",
        "creator": "geraldfiebig",
        "license": "CC0 1.0"
      },
      {
        "name": "Bicycle-bell_03",
        "creator": "newagesoup",
        "license": "CC0 1.0"
      },
      {
        "name": "Bicycle-pedal",
        "creator": "gerfaut83",
        "license": "CC0 1.0"
      },
      {
        "name": "Bicycle",
        "creator": "JoneagleX",
        "license": "CC0 1.0"
      },
      {
        "name": "Bike bell, Skateboard Sound",
        "creator": "dersuperanton",
        "license": "CC BY 4.0 / CC0 1.0"
      },
      {
        "name": "BIKE CHAIN - 2",
        "creator": "SamuelGremaud",
        "license": "CC0 1.0"
      },
      {
        "name": "Bike Tire Quick Double Stop",
        "creator": "RoofDog",
        "license": "CC0 1.0"
      },
      {
        "name": "Bike wheel, coasting, medium speed, Indoor adult murmur, large group",
        "creator": "SpliceSound",
        "license": "CC0 1.0"
      },
      {
        "name": "Bike_click2, Bike_gear_shift_click, Bike_thump3, Bike_thumps_front, Tire_thump",
        "creator": "ChemiCatz",
        "license": "CC0 1.0"
      },
      {
        "name": "Bike_Wreck",
        "creator": "1sticky8",
        "license": "CC0 1.0"
      },
      {
        "name": "Birds_2, Rustling_leaves",
        "creator": "laurenmg95",
        "license": "CC BY 4.0 / CC0 1.0"
      },
      {
        "name": "Birds_early_morning_5, Pigeons_wings",
        "creator": "Zabuhailo",
        "license": "CC BY 4.0"
      },
      {
        "name": "BMW 530D E60 Exterior Passby, BMW F12 640D (120/130kmph), Cars in motion Random Car Passby 2, Cars in motion wet asphalt passby, Renault kangoo 1.6 16v passby, Renault Master 28dTi, Renault Master F3500 dCi135",
        "creator": "Soundholder",
        "license": "CC BY 3.0"
      },
      {
        "name": "Bus Idle 1",
        "creator": "Rylius",
        "license": "CC BY 4.0"
      },
      {
        "name": "Bus Step Lowering FS",
        "creator": "Sailor55",
        "license": "CC BY 4.0"
      },
      {
        "name": "Cafe_burger_king_161021_0310",
        "creator": "AlexanderChe",
        "license": "CC0 1.0"
      },
      {
        "name": "Car Horn",
        "creator": "Audy_Leonard",
        "license": "CC0 1.0"
      },
      {
        "name": "Car soundz",
        "creator": "Vesperia94",
        "license": "CC0 1.0"
      },
      {
        "name": "Car_horn_long, Car_horn_mid",
        "creator": "Adam_N",
        "license": "CC0 1.0"
      },
      {
        "name": "Caralarm",
        "creator": "soundingoffagain",
        "license": "CC0 1.0"
      },
      {
        "name": "Cash Register Purchase",
        "creator": "Zott820",
        "license": "CC0 1.0"
      },
      {
        "name": "Cemeterygate3",
        "creator": "celadon_noise",
        "license": "CC0 1.0"
      },
      {
        "name": "Chrysler LHS tire squeal 03",
        "creator": "audible-edge",
        "license": "CC0 1.0"
      },
      {
        "name": "Churchbell 1",
        "creator": "derjuli",
        "license": "CC0 1.0"
      },
      {
        "name": "City Car Horn Noise, City Droping of Truck Tailgate, City Passing Subway Train, City Roadsweeper with Sidewalk Noise, Sidewalk Noise with Car Breaks Squeeks",
        "creator": "synthetic-oz",
        "license": "CC BY 3.0"
      },
      {
        "name": "City sound",
        "creator": "nikviolinist97",
        "license": "CC0 1.0"
      },
      {
        "name": "Clad Quarter 6",
        "creator": "greenvwbeetle",
        "license": "CC0 1.0"
      },
      {
        "name": "Clap",
        "creator": "Kyanite_",
        "license": "CC0 1.0"
      },
      {
        "name": "Closing a car door",
        "creator": "Eelke",
        "license": "CC BY 3.0"
      },
      {
        "name": "ClothesDryer1",
        "creator": "MaudeCat",
        "license": "CC0 1.0"
      },
      {
        "name": "ComfortBikeRide, Dog Barking in Brussels Street",
        "creator": "Iwan Gabovitch (qubodup)",
        "license": "CC BY 3.0 / CC BY 4.0"
      },
      {
        "name": "Cowbell (cowbell_ff_2.wav)",
        "creator": "Samulis",
        "license": "CC0 1.0"
      },
      {
        "name": "Creaking sailing boat",
        "creator": "jimsim",
        "license": "CC BY 4.0"
      },
      {
        "name": "Crowd Noise 1",
        "creator": "iamazerrad",
        "license": "CC0 1.0"
      },
      {
        "name": "Cups tinkling",
        "creator": "Moggi",
        "license": "CC BY 3.0"
      },
      {
        "name": "Cutlery 2",
        "creator": "Aiwha",
        "license": "CC BY 4.0"
      },
      {
        "name": "Dog barking",
        "creator": "MichelleGrobler",
        "license": "CC0 1.0"
      },
      {
        "name": "Door Knock",
        "creator": "Timmeh515",
        "license": "CC0 1.0"
      },
      {
        "name": "Dropping and picking up Keys 1",
        "creator": "vince2323",
        "license": "CC BY 4.0"
      },
      {
        "name": "Epson receipt printer3",
        "creator": "azumarill",
        "license": "CC0 1.0"
      },
      {
        "name": "Explosion In The Air",
        "creator": "TunePocket (miksmusic)",
        "license": "CC BY 3.0"
      },
      {
        "name": "Footsteps on concrete",
        "creator": "callumgrgbrrgbrvb",
        "license": "CC0 1.0"
      },
      {
        "name": "Footsteps with Concrete and Gravel",
        "creator": "Alhoon",
        "license": "CC0 1.0"
      },
      {
        "name": "Found can crush 2",
        "creator": "apinasaundi",
        "license": "CC0 1.0"
      },
      {
        "name": "Frying pan",
        "creator": "Kalou",
        "license": "CC BY 3.0"
      },
      {
        "name": "GullsChatter",
        "creator": "LouisDirector",
        "license": "CC0 1.0"
      },
      {
        "name": "Gym Lights Powering Up",
        "creator": "OBXJohn",
        "license": "CC0 1.0"
      },
      {
        "name": "Hairdryer",
        "creator": "Cigaro30",
        "license": "CC BY 3.0"
      },
      {
        "name": "Helicopter.L",
        "creator": "nhaudio",
        "license": "CC BY 4.0"
      },
      {
        "name": "Horse Clip Clopping Downhill (stereo)",
        "creator": "swiftoid",
        "license": "CC0 1.0"
      },
      {
        "name": "Idle truck",
        "creator": "Corsica_S",
        "license": "CC BY 4.0"
      },
      {
        "name": "Medium Crowd Clapping 1",
        "creator": "jentlemen",
        "license": "CC0 1.0"
      },
      {
        "name": "Metallic_Scraping_Frantic",
        "creator": "mickyman5000",
        "license": "CC0 1.0"
      },
      {
        "name": "More glasses clinking",
        "creator": "ToddBradley",
        "license": "CC0 1.0"
      },
      {
        "name": "NYC_Subway train, screeching to a halt",
        "creator": "carroll27",
        "license": "CC0 1.0"
      },
      {
        "name": "One bark of a poodle dog",
        "creator": "fabiopx",
        "license": "CC0 1.0"
      },
      {
        "name": "People 02",
        "creator": "VKProduktion",
        "license": "CC0 1.0"
      },
      {
        "name": "Pig - Grunt 3 - 96kHz, Pig - Multiple Snorts 2",
        "creator": "JarredGibb",
        "license": "CC0 1.0"
      },
      {
        "name": "Pouring Wine",
        "creator": "bfederi1",
        "license": "CC0 1.0"
      },
      {
        "name": "Pressing a light toggle switch",
        "creator": "hintringer",
        "license": "CC0 1.0"
      },
      {
        "name": "Raod Noise Over Steel Plates Bangkok",
        "creator": "freesoundjon01",
        "license": "CC0 1.0"
      },
      {
        "name": "Riding skateboard on road",
        "creator": "FartBiscuit1700",
        "license": "CC BY 3.0"
      },
      {
        "name": "Ryuuzan_shop_door_bell00",
        "creator": "ryuuzan",
        "license": "CC0 1.0"
      },
      {
        "name": "S-Bahn Train 5",
        "creator": "simgo",
        "license": "CC0 1.0"
      },
      {
        "name": "S010_Engine_Idle_Mono",
        "creator": "Pól",
        "license": "CC0 1.0"
      },
      {
        "name": "Saw_01",
        "creator": "isaacpauls",
        "license": "CC0 1.0"
      },
      {
        "name": "Scissors cutting paper 2, Water splash 1",
        "creator": "swordofkings128",
        "license": "CC0 1.0"
      },
      {
        "name": "Short pigeon wing flap",
        "creator": "zouzmusic",
        "license": "CC0 1.0"
      },
      {
        "name": "SIREN BLIPS, WaHi Airbrakes blast, WaHi siren chirps, WaHi siren to loop",
        "creator": "chripei",
        "license": "CC0 1.0"
      },
      {
        "name": "Small Thuds",
        "creator": "Nightflame",
        "license": "CC0 1.0"
      },
      {
        "name": "Sparrows",
        "creator": "ERH",
        "license": "CC BY 3.0"
      },
      {
        "name": "Squeaky Wheels",
        "creator": "meggiepie",
        "license": "CC0 1.0"
      },
      {
        "name": "Staten Island Ferry Horn (Close), Staten Island Ferry Horn",
        "creator": "nathanvladimirovich",
        "license": "CC0 1.0"
      },
      {
        "name": "Steam iron",
        "creator": "dersinnsspace",
        "license": "CC0 1.0"
      },
      {
        "name": "Steam_burst",
        "creator": "pengo_au",
        "license": "CC0 1.0"
      },
      {
        "name": "Traffic",
        "creator": "jjjeahh",
        "license": "CC0 1.0"
      },
      {
        "name": "Train Diesel Double Horn from Class 142 with Reverb",
        "creator": "AMBIOSIS",
        "license": "CC BY 4.0"
      },
      {
        "name": "Train1",
        "creator": "Andrew Duke",
        "license": "CC BY 3.0"
      },
      {
        "name": "Trash Truck Reverse Beep",
        "creator": "mkoenig",
        "license": "CC BY 3.0"
      },
      {
        "name": "Vinyl Lead-In Groove 02",
        "creator": "Groschi",
        "license": "CC0 1.0"
      },
      {
        "name": "Waitingforbuspneumaticsnewyorkcity",
        "creator": "edbles",
        "license": "CC BY 3.0"
      },
      {
        "name": "Washing machine",
        "creator": "michorvath",
        "license": "CC0 1.0"
      },
      {
        "name": "Water, mall fountain",
        "creator": "giddster",
        "license": "CC0 1.0"
      },
      {
        "name": "WaterRunning01",
        "creator": "Shain_T",
        "license": "CC0 1.0"
      },
      {
        "name": "Wave close coast small 006 / 008 / 009",
        "creator": "klankbeeld of Freesound.org",
        "license": "CC BY 3.0 / CC BY 4.0"
      },
      {
        "name": "Windy autumn - bicycle arriving and hand-breaking",
        "creator": "whirlproductions",
        "license": "CC0 1.0"
      },
      {
        "name": "Wood - Chopping 1 snappy",
        "creator": "ldezem",
        "license": "CC0 1.0"
      },
      {
        "name": "Zip Unzip",
        "creator": "bbrocer",
        "license": "CC0 1.0"
      }
    ],
    "badge": "Reference Catalog"
  },
  {
    "id": "voices",
    "title": "12. Voices (Speech Synthesis)",
    "description": "Speech synthesis models & neural audio codec referenced in the catalog.",
    "items": [
      {
        "name": "Maya-1, a model that speaks",
        "url": "https://huggingface.co/maya-research/maya1",
        "creator": "Maya Research",
        "license": "Apache 2.0",
        "notes": "Spoken street lines, trimmed, paced and levelled."
      },
      {
        "name": "SNAC, a codec for speech",
        "url": "https://github.com/hubertsiuzdak/snac",
        "creator": "Hubert Siuzdak",
        "license": "MIT",
        "notes": "Spoken street lines, trimmed, paced and levelled."
      }
    ],
    "badge": "Reference Catalog"
  },
  {
    "id": "fonts",
    "title": "13. Lettering (Typefaces & Fonts)",
    "description": "Complete typeface attribution list from the reference catalog. Bike Delhi NCR directly loads Inter, Noto Sans Devanagari, and Playfair Display via Google Fonts.",
    "items": [
      {
        "name": "Abril Fatface",
        "creator": "TypeTogether",
        "license": "OFL 1.1",
        "notes": "Reserved font name(s): \"Abril\", \"Abril Fatface\""
      },
      {
        "name": "Alfa Slab One",
        "creator": "The Alfa Slab One Project Authors",
        "license": "OFL 1.1",
        "notes": "Reserved font name(s): \"Alfa Slab\""
      },
      {
        "name": "Anton",
        "creator": "The Anton Project Authors",
        "license": "OFL 1.1"
      },
      {
        "name": "Archivo Black",
        "creator": "The Archivo Black Project Authors",
        "license": "OFL 1.1"
      },
      {
        "name": "Bangers, Barlow, Barlow Condensed (street covers & printed things), Bebas Neue",
        "creator": "Typeface Authors",
        "license": "OFL 1.1"
      },
      {
        "name": "Blankenburg",
        "creator": "Peter Wiegel",
        "license": "OFL 1.1"
      },
      {
        "name": "BM Jua",
        "creator": "Woowa Brothers Corporation",
        "license": "OFL 1.1",
        "notes": "Reserved font name(s): \"BM JUA\""
      },
      {
        "name": "Bungee",
        "creator": "The Bungee Project Authors",
        "license": "OFL 1.1"
      },
      {
        "name": "Cinzel",
        "creator": "The Cinzel Project Authors",
        "license": "OFL 1.1"
      },
      {
        "name": "DM Serif Display",
        "creator": "Adobe Systems Inc. / Google LLC",
        "license": "OFL 1.1",
        "notes": "Reserved font name(s): \"Source\""
      },
      {
        "name": "EB Garamond",
        "creator": "Georg Duffner",
        "license": "OFL 1.1"
      },
      {
        "name": "Figtree",
        "creator": "The Figtree Project Authors",
        "license": "OFL 1.1"
      },
      {
        "name": "Fraunces, Gloock, Great Vibes, Instrument Serif, Inter",
        "creator": "Typeface Authors",
        "license": "OFL 1.1"
      },
      {
        "name": "Kalam",
        "creator": "Indian Type Foundry",
        "license": "OFL 1.1"
      },
      {
        "name": "Kaushan Script",
        "creator": "Pablo Impallari, Igino Marini",
        "license": "OFL 1.1"
      },
      {
        "name": "League Spartan",
        "creator": "Micah Rich, Caroline Hadilaksono, Tyler Finck",
        "license": "OFL 1.1"
      },
      {
        "name": "Lobster",
        "creator": "The Lobster Project Authors",
        "license": "OFL 1.1",
        "notes": "Reserved font name(s): \"Lobster\""
      },
      {
        "name": "LXGW WenKai",
        "creator": "LXGW / The Klee Project Authors",
        "license": "OFL 1.1"
      },
      {
        "name": "Montserrat",
        "creator": "The Montserrat Project Authors",
        "license": "OFL 1.1"
      },
      {
        "name": "Noto Sans, Noto Serif, Noto Serif Hebrew, Noto Naskh Arabic",
        "creator": "Google LLC",
        "license": "OFL 1.1"
      },
      {
        "name": "Noto Sans CJK & Noto Serif CJK",
        "creator": "Adobe",
        "license": "OFL 1.1",
        "notes": "Reserved font name(s): \"Source\""
      },
      {
        "name": "Old Standard TT",
        "creator": "Alexey Kryukov",
        "license": "OFL 1.1"
      },
      {
        "name": "Open DIN",
        "creator": "OSP, Antoine Begon, Ludivine Loiseau, Harrisson",
        "license": "OFL 1.1"
      },
      {
        "name": "Pacifico",
        "creator": "The Pacifico Project Authors",
        "license": "OFL 1.1"
      },
      {
        "name": "Permanent Marker",
        "creator": "Font Diner, Inc.",
        "license": "Apache 2.0"
      },
      {
        "name": "Poppins",
        "creator": "Indian Type Foundry",
        "license": "OFL 1.1"
      },
      {
        "name": "Quattrocento",
        "creator": "Pablo Impallari",
        "license": "OFL 1.1"
      },
      {
        "name": "Quicksand",
        "creator": "The Quicksand Project Authors",
        "license": "OFL 1.1"
      },
      {
        "name": "Righteous",
        "creator": "Brian J. Bonislawsky DBA Astigmatic",
        "license": "OFL 1.1",
        "notes": "Reserved font name(s): \"Righteous\""
      },
      {
        "name": "Roboto Slab",
        "creator": "Google Inc., Christian Robertson",
        "license": "Apache 2.0"
      },
      {
        "name": "Rubik Mono One",
        "creator": "The Rubik Project Authors",
        "license": "OFL 1.1"
      },
      {
        "name": "Shrikhand",
        "creator": "Jonny Pinhorn",
        "license": "OFL 1.1"
      },
      {
        "name": "Space Grotesk",
        "creator": "The Space Grotesk Project Authors",
        "license": "OFL 1.1"
      },
      {
        "name": "Special Elite",
        "creator": "Brian J. Bonislawsky DBA Astigmatic",
        "license": "Apache 2.0"
      },
      {
        "name": "TeX Gyre",
        "creator": "Boguslaw Jackowski & Janusz M. Nowacki",
        "license": "GUST Font License"
      },
      {
        "name": "Vollkorn",
        "creator": "Friedrich Althausen, Jan Yanone Gerner",
        "license": "OFL 1.1"
      }
    ],
    "badge": "Reference Catalog"
  },
  {
    "id": "software",
    "title": "14. Software Libraries",
    "description": "Core open-source software libraries credited in the reference catalog.",
    "items": [
      {
        "name": "earcut",
        "url": "https://www.npmjs.com/package/earcut",
        "creator": "Copyright (c) 2026, Mapbox",
        "license": "ISC",
        "notes": "Version 3.2.4 (reference catalog)"
      },
      {
        "name": "three.js",
        "url": "https://threejs.org/",
        "creator": "Copyright © 2010–2026 three.js authors",
        "license": "MIT",
        "notes": "Version 0.186.1 (reference catalog)"
      },
      {
        "name": "meshoptimizer",
        "url": "https://github.com/zeux/meshoptimizer",
        "creator": "Copyright 2016–2026 Arseny Kapoulkine",
        "license": "MIT"
      },
      {
        "name": "fflate",
        "url": "https://github.com/101arrowz/fflate",
        "creator": "Copyright 2023 Arjun Barrett",
        "license": "MIT"
      }
    ],
    "badge": "Reference Catalog"
  },
  {
    "id": "licenses",
    "title": "15. Full License Texts & Notices",
    "description": "Full permissive license texts and summary notices for all credited works.",
    "items": [
      {
        "name": "ISC License (earcut)",
        "creator": "Copyright (c) 2026, Mapbox",
        "license": "ISC",
        "notes": "Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies. THE SOFTWARE IS PROVIDED \"AS IS\" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE."
      },
      {
        "name": "MIT License (three.js, meshoptimizer, fflate)",
        "creator": "Three.js Authors, Arseny Kapoulkine, Arjun Barrett",
        "license": "MIT",
        "notes": "Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the \"Software\"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE."
      },
      {
        "name": "SIL Open Font License 1.1 (Summary of Key Conditions)",
        "creator": "SIL International",
        "license": "OFL 1.1",
        "notes": "1) Neither the Font Software nor any of its individual components, in Original or Modified Versions, may be sold by itself. 2) Original or Modified Versions may be bundled, redistributed and/or sold with any software, provided that each copy contains the copyright notice and this license. 3) No Modified Version may use the Reserved Font Name(s) unless explicit written permission is granted. 4) Names of Copyright Holders/Authors may not be used to promote or endorse any Modified Version without permission. 5) The Font Software must be distributed entirely under this license."
      },
      {
        "name": "Apache License 2.0",
        "creator": "Apache Software Foundation",
        "license": "Apache 2.0",
        "url": "http://www.apache.org/licenses/LICENSE-2.0",
        "notes": "Standard permissive license with patent grant; requires preserving copyright/license notices and stating changes in modified files."
      },
      {
        "name": "GUST Font License",
        "creator": "GUST e-Foundry (TeX Gyre)",
        "license": "LPPL v1.3c+",
        "url": "http://tug.org/fonts/licenses/GUST-FONT-LICENSE.txt",
        "notes": "Distributed under LPPL v1.3c or later; derived works are requested to change font and manifest names."
      },
      {
        "name": "CC0 1.0 Universal, CC BY 3.0 / 4.0 & ODbL 1.0",
        "creator": "Creative Commons / Open Data Commons",
        "license": "CC0 / CC BY / ODbL",
        "url": "https://creativecommons.org/licenses/",
        "notes": "CC0 1.0 dedicates works to the public domain without restriction. CC BY 3.0 / 4.0 allow sharing and adaptation with attribution, license link, and indication of changes made. ODbL 1.0 applies to derivative OpenStreetMap / Overture map databases."
      }
    ],
    "badge": "Reference Catalog"
  },
  {
    "id": "gizmo",
    "title": "16. Headless Blender City Pipeline (Gizmo Labs Guide & Delhi Blueprint)",
    "description": "Credits from Build any city in 3D with Claude Code and Blender (https://gizmo-labs.com/guides/claude-code-blender-city/) and the companion Delhi NCR 3D City Model Blueprint implemented in blender-city/.",
    "badge": "Reference Catalog",
    "items": [
      {
        "name": "Gizmo Labs — Build any city in 3D with Claude Code and Blender",
        "url": "https://gizmo-labs.com/guides/claude-code-blender-city/",
        "creator": "Gizmo Labs",
        "license": "Methodology & Guide",
        "notes": "10-stage headless pipeline, 1.5km inner zone / 500m outer tiles, pitched roofs, monument exclusion, shader bevels, shadow-matched sun & automated QC assertions."
      },
      {
        "name": "Geofabrik Regional OpenStreetMap Extract & osmium",
        "url": "https://download.geofabrik.de/asia/india/northern-zone-latest.osm.pbf",
        "creator": "OpenStreetMap Contributors / Geofabrik / osmcode",
        "license": "ODbL 1.0",
        "notes": "Referenced by blender-city/scripts/01_fetch_osm.sh for offline Delhi NCR layer clipping."
      },
      {
        "name": "NASA SRTM 30 m DEM via OpenTopoData",
        "url": "https://api.opentopodata.org/",
        "creator": "NASA / USGS / OpenTopoData",
        "license": "Public Domain",
        "notes": "Referenced by blender-city/scripts/02_fetch_dem.py with morphological bare-earth opening filter."
      },
      {
        "name": "Esri / Vantor / Earthstar Geographics Satellite Imagery",
        "url": "https://gizmo-labs.com/guides/claude-code-blender-city/",
        "creator": "Esri, Vantor, Earthstar Geographics, GIS User Community",
        "license": "Educational Demo Only",
        "notes": "Referenced for educational satellite basemap draping (check commercial license before selling renders)."
      },
      {
        "name": "Poly Haven — Jacaranda Tree (Leaves Reference)",
        "url": "https://polyhaven.com/a/jacaranda_tree",
        "creator": "Rob Tuytel & Rico Cilliers",
        "license": "CC0 1.0",
        "notes": "Referenced in the Gizmo Labs Blender guide."
      },
      {
        "name": "Poly Haven — Additional Textures & Street Props",
        "url": "https://polyhaven.com/",
        "creator": "James Ray Cock, Josh Dean, GurJas Studios, Gonçalo Felício, Kirill Sannikov, Stuart Attenborrow, Amal Kumar, Charlotte Baglioni, Christopher Melani",
        "license": "CC0 1.0",
        "notes": "Outdoor Table Chair Set 01, Planter Box 01–03, Street Lamp 01/02, Large Iron Gate, Metal Trash Can, Fire Hydrant, Painted Wooden Bench, Modular Street Seating, Shrub 01–04, Plastered Wall, Red Plaster Weathered, Grass Ground, Park Dirt, Brick Wall 12, Pine Bark."
      },
      {
        "name": "Three D Scans",
        "url": "https://threedscans.com/",
        "creator": "Oliver Laric",
        "license": "Public Scan Archive",
        "notes": "Classical statue scans credited in the Gizmo Labs Rome guide."
      },
      {
        "name": "Cinzel Typeface",
        "url": "https://fonts.google.com/specimen/Cinzel",
        "creator": "Natanael Gama",
        "license": "OFL 1.1",
        "notes": "Monumental display lettering credited in the Gizmo Labs guide."
      },
      {
        "name": "Blender 4.x & Python Scientific Stack",
        "url": "https://www.blender.org/",
        "creator": "Blender Foundation, Shapely, SciPy, NumPy, Matplotlib",
        "license": "GPL / BSD / Permissive",
        "notes": "Headless scene generation & Cycles rendering stack in blender-city/scripts/05_build_scene.py."
      }
    ]
  }
];
