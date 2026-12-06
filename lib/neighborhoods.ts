import type { Area } from "@/lib/areas";

type RatingKey = "schools" | "family" | "nightlife" | "walkability" | "transit" | "outdoors" | "quiet" | "shopping" | "dining" | "safety" | "commuteScore";
export type Neighborhood = {
  name: string;
  city: string;
  county: string;
  latitude: number;
  longitude: number;
  ratings: Partial<Pick<Area, RatingKey>>;
  sourceName: string;
  sourceUrl: string;
};

const slcSource = "https://www.slc.gov/mayor/home/community-outreach/community-council-boundaries/";
const provoSource = "https://www.provo.gov/282/Neighborhood-District-Program";
const ogdenSource = "https://bids.ogdencity.com/DocumentCenter/View/8257/Neighborhood-Guide-PDF";
const sandySource = "https://sandy.utah.gov/area-master-plans";

// Neighborhood names come from municipal neighborhood/council maps and plans.
// Ratings and point locations below are directional editorial estimates, not official scores or boundaries.
export const neighborhoods: Neighborhood[] = [
  { name: "Sugar House", city: "Salt Lake City", county: "Salt Lake", latitude: 40.724, longitude: -111.858, ratings: { walkability: 8, transit: 7, nightlife: 7, dining: 8, shopping: 9, outdoors: 8, quiet: 5 }, sourceName: "Salt Lake City community boundaries", sourceUrl: slcSource },
  { name: "The Avenues", city: "Salt Lake City", county: "Salt Lake", latitude: 40.778, longitude: -111.873, ratings: { walkability: 7, transit: 6, outdoors: 9, quiet: 7, family: 7, dining: 6, shopping: 6 }, sourceName: "Salt Lake City community boundaries", sourceUrl: slcSource },
  { name: "Rose Park", city: "Salt Lake City", county: "Salt Lake", latitude: 40.790, longitude: -111.930, ratings: { walkability: 6, transit: 6, outdoors: 7, quiet: 7, family: 7, commuteScore: 8 }, sourceName: "Salt Lake City community boundaries", sourceUrl: slcSource },
  { name: "Downtown", city: "Salt Lake City", county: "Salt Lake", latitude: 40.759, longitude: -111.891, ratings: { walkability: 9, transit: 9, nightlife: 9, dining: 9, shopping: 8, quiet: 3, commuteScore: 9 }, sourceName: "Salt Lake City community boundaries", sourceUrl: slcSource },
  { name: "Liberty Wells", city: "Salt Lake City", county: "Salt Lake", latitude: 40.737, longitude: -111.890, ratings: { walkability: 7, transit: 7, outdoors: 7, quiet: 6, dining: 7, shopping: 7 }, sourceName: "Salt Lake City community boundaries", sourceUrl: slcSource },
  { name: "East Bench", city: "Salt Lake City", county: "Salt Lake", latitude: 40.735, longitude: -111.821, ratings: { walkability: 5, transit: 5, outdoors: 9, quiet: 8, family: 7, commuteScore: 7 }, sourceName: "Salt Lake City community boundaries", sourceUrl: slcSource },
  { name: "Central City", city: "Salt Lake City", county: "Salt Lake", latitude: 40.751, longitude: -111.870, ratings: { walkability: 8, transit: 8, nightlife: 8, dining: 8, shopping: 8, quiet: 4 }, sourceName: "Salt Lake City community boundaries", sourceUrl: slcSource },
  { name: "Fairpark", city: "Salt Lake City", county: "Salt Lake", latitude: 40.779, longitude: -111.922, ratings: { walkability: 6, transit: 7, outdoors: 7, quiet: 6, commuteScore: 8 }, sourceName: "Salt Lake City community boundaries", sourceUrl: slcSource },
  { name: "Historic Sandy", city: "Sandy", county: "Salt Lake", latitude: 40.586, longitude: -111.890, ratings: { walkability: 6, transit: 6, quiet: 8, family: 8, shopping: 6 }, sourceName: "Sandy City area plans", sourceUrl: sandySource },
  { name: "Sandy Downtown", city: "Sandy", county: "Salt Lake", latitude: 40.573, longitude: -111.891, ratings: { walkability: 7, transit: 7, dining: 7, shopping: 8, commuteScore: 8, quiet: 5 }, sourceName: "Sandy City area plans", sourceUrl: sandySource },
  { name: "Downtown", city: "Provo", county: "Utah", latitude: 40.234, longitude: -111.659, ratings: { walkability: 8, transit: 7, nightlife: 8, dining: 8, shopping: 7, quiet: 4 }, sourceName: "Provo Neighborhood District Program", sourceUrl: provoSource },
  { name: "University", city: "Provo", county: "Utah", latitude: 40.250, longitude: -111.649, ratings: { walkability: 7, transit: 7, nightlife: 8, dining: 7, family: 6, quiet: 5 }, sourceName: "Provo Neighborhood District Program", sourceUrl: provoSource },
  { name: "Riverbottoms", city: "Provo", county: "Utah", latitude: 40.279, longitude: -111.682, ratings: { outdoors: 9, quiet: 8, family: 8, walkability: 4, commuteScore: 7 }, sourceName: "Provo Neighborhood District Program", sourceUrl: provoSource },
  { name: "Edgemont", city: "Provo", county: "Utah", latitude: 40.272, longitude: -111.625, ratings: { outdoors: 9, quiet: 8, family: 8, walkability: 4, commuteScore: 6 }, sourceName: "Provo Neighborhood District Program", sourceUrl: provoSource },
  { name: "Foothills", city: "Provo", county: "Utah", latitude: 40.263, longitude: -111.617, ratings: { outdoors: 10, quiet: 8, family: 7, walkability: 3, commuteScore: 6 }, sourceName: "Provo Neighborhood District Program", sourceUrl: provoSource },
  { name: "North Park", city: "Provo", county: "Utah", latitude: 40.267, longitude: -111.697, ratings: { family: 8, quiet: 7, walkability: 5, outdoors: 7, commuteScore: 7 }, sourceName: "Provo Neighborhood District Program", sourceUrl: provoSource },
  { name: "Grandview North", city: "Provo", county: "Utah", latitude: 40.256, longitude: -111.719, ratings: { family: 8, quiet: 7, walkability: 4, outdoors: 7 }, sourceName: "Provo Neighborhood District Program", sourceUrl: provoSource },
  { name: "Timp", city: "Provo", county: "Utah", latitude: 40.225, longitude: -111.632, ratings: { family: 8, quiet: 7, outdoors: 8, walkability: 4 }, sourceName: "Provo Neighborhood District Program", sourceUrl: provoSource },
  { name: "East Bay", city: "Provo", county: "Utah", latitude: 40.216, longitude: -111.652, ratings: { outdoors: 8, quiet: 7, family: 8, walkability: 4 }, sourceName: "Provo Neighborhood District Program", sourceUrl: provoSource },
  { name: "East Bench", city: "Ogden", county: "Weber", latitude: 41.224, longitude: -111.927, ratings: { outdoors: 9, quiet: 8, family: 8, walkability: 5, commuteScore: 7 }, sourceName: "Ogden City Neighborhood Guide", sourceUrl: ogdenSource },
  { name: "East Central", city: "Ogden", county: "Weber", latitude: 41.218, longitude: -111.965, ratings: { walkability: 7, transit: 7, dining: 7, nightlife: 6, quiet: 5, commuteScore: 8 }, sourceName: "Ogden City Neighborhood Guide", sourceUrl: ogdenSource },
  { name: "Downtown", city: "Ogden", county: "Weber", latitude: 41.223, longitude: -111.973, ratings: { walkability: 8, transit: 7, nightlife: 8, dining: 8, shopping: 7, quiet: 4, commuteScore: 8 }, sourceName: "Ogden City Neighborhood Guide", sourceUrl: ogdenSource },
  { name: "Shadow Valley", city: "Ogden", county: "Weber", latitude: 41.252, longitude: -111.921, ratings: { quiet: 8, family: 8, outdoors: 9, walkability: 3, commuteScore: 6 }, sourceName: "Ogden City Neighborhood Guide", sourceUrl: ogdenSource },
  { name: "North End", city: "Ogden", county: "Weber", latitude: 41.246, longitude: -111.973, ratings: { quiet: 7, family: 7, outdoors: 7, walkability: 4 }, sourceName: "Ogden City Neighborhood Guide", sourceUrl: ogdenSource },
  { name: "West Ogden", city: "Ogden", county: "Weber", latitude: 41.222, longitude: -112.000, ratings: { walkability: 5, quiet: 5, commuteScore: 7 }, sourceName: "Ogden City Neighborhood Guide", sourceUrl: ogdenSource },
];

export function parentAreaForNeighborhood(neighborhood: Neighborhood, areas: Area[]) {
  return areas.find(area => area.city === neighborhood.city);
}
