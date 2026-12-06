export type Area = { city: string; county: string; population: number; populationYear: number; schools: number; family: number; nightlife: number; walkability: number; transit: number; outdoors: number; quiet: number; shopping: number; dining: number; safety: number; commuteScore: number; medianHome: number; latitude: number; longitude: number };

// Lifestyle ratings are directional product heuristics (1–10), not official ratings.
// Census population is the 2020 municipal count. Price signals are rough editorial proxies used only for ranking.
export const areas: Area[] = [
  { city:"Salt Lake City", county:"Salt Lake", population:199723, populationYear:2020, schools:6,family:6,nightlife:8,walkability:8,transit:8,outdoors:7,quiet:5,shopping:8,dining:9,safety:6,commuteScore:8,medianHome:650000,latitude:40.7608,longitude:-111.8910 },
  { city:"Provo", county:"Utah", population:115162, populationYear:2020, schools:8,family:8,nightlife:7,walkability:6,transit:7,outdoors:9,quiet:6,shopping:8,dining:8,safety:7,commuteScore:6,medianHome:520000,latitude:40.2453,longitude:-111.6451 },
  { city:"Orem", county:"Utah", population:98129, populationYear:2020, schools:8,family:8,nightlife:5,walkability:5,transit:6,outdoors:8,quiet:7,shopping:9,dining:7,safety:7,commuteScore:7,medianHome:510000,latitude:40.2981,longitude:-111.6994 },
  { city:"Lehi", county:"Utah", population:75907, populationYear:2020, schools:8,family:9,nightlife:4,walkability:4,transit:4,outdoors:8,quiet:7,shopping:8,dining:7,safety:8,commuteScore:7,medianHome:620000,latitude:40.4144,longitude:-111.8718 },
  { city:"American Fork", county:"Utah", population:33337, populationYear:2020, schools:8,family:9,nightlife:4,walkability:4,transit:4,outdoors:8,quiet:8,shopping:7,dining:6,safety:8,commuteScore:6,medianHome:590000,latitude:40.3779,longitude:-111.7951 },
  { city:"Pleasant Grove", county:"Utah", population:37726, populationYear:2020, schools:8,family:9,nightlife:3,walkability:4,transit:4,outdoors:9,quiet:8,shopping:6,dining:5,safety:8,commuteScore:6,medianHome:570000,latitude:40.3715,longitude:-111.7412 },
  { city:"Spanish Fork", county:"Utah", population:42602, populationYear:2020, schools:7,family:9,nightlife:3,walkability:3,transit:3,outdoors:8,quiet:9,shopping:6,dining:5,safety:8,commuteScore:5,medianHome:500000,latitude:40.1100,longitude:-111.6405 },
  { city:"Springville", county:"Utah", population:35268, populationYear:2020, schools:7,family:9,nightlife:3,walkability:4,transit:3,outdoors:8,quiet:8,shopping:6,dining:5,safety:8,commuteScore:5,medianHome:520000,latitude:40.1643,longitude:-111.6195 },
  { city:"Saratoga Springs", county:"Utah", population:37696, populationYear:2020, schools:7,family:9,nightlife:2,walkability:2,transit:2,outdoors:8,quiet:9,shopping:4,dining:3,safety:8,commuteScore:5,medianHome:590000,latitude:40.3447,longitude:-111.9148 },
  { city:"Draper", county:"Salt Lake", population:51017, populationYear:2020, schools:8,family:8,nightlife:5,walkability:4,transit:6,outdoors:9,quiet:7,shopping:8,dining:7,safety:8,commuteScore:8,medianHome:780000,latitude:40.4952,longitude:-111.8607 },
  { city:"Sandy", county:"Salt Lake", population:96904, populationYear:2020, schools:8,family:8,nightlife:5,walkability:5,transit:7,outdoors:9,quiet:7,shopping:9,dining:8,safety:7,commuteScore:8,medianHome:680000,latitude:40.5717,longitude:-111.8499 },
  { city:"Herriman", county:"Salt Lake", population:55144, populationYear:2020, schools:7,family:9,nightlife:2,walkability:2,transit:2,outdoors:8,quiet:9,shopping:5,dining:4,safety:8,commuteScore:5,medianHome:650000,latitude:40.4899,longitude:-112.0170 },
  { city:"Layton", county:"Davis", population:81773, populationYear:2020, schools:7,family:8,nightlife:4,walkability:4,transit:6,outdoors:8,quiet:7,shopping:8,dining:7,safety:7,commuteScore:7,medianHome:480000,latitude:41.0774,longitude:-111.9607 },
  { city:"Ogden", county:"Weber", population:87321, populationYear:2020, schools:6,family:7,nightlife:6,walkability:6,transit:6,outdoors:10,quiet:5,shopping:7,dining:7,safety:5,commuteScore:6,medianHome:400000,latitude:41.2284,longitude:-111.9681 },
  { city:"Logan", county:"Cache", population:52778, populationYear:2020, schools:8,family:8,nightlife:5,walkability:6,transit:6,outdoors:9,quiet:8,shopping:7,dining:7,safety:7,commuteScore:6,medianHome:400000,latitude:41.7403,longitude:-111.8418 },
  { city:"St. George", county:"Washington", population:95342, populationYear:2020, schools:7,family:8,nightlife:5,walkability:4,transit:3,outdoors:10,quiet:8,shopping:8,dining:7,safety:8,commuteScore:7,medianHome:520000,latitude:37.0818,longitude:-113.5646 },
];

export const counties = [...new Set(areas.map(a => a.county))].sort();
