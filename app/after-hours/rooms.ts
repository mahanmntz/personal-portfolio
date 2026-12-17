export const rooms = [
  { id: "gallery", title: "Gallery", label: "Behind the lens", number: "01" },
  { id: "on-repeat", title: "On Repeat", label: "In rotation", number: "02" },
  { id: "watchlist", title: "Watchlist", label: "On screen", number: "03" },
  { id: "bookshelf", title: "Bookshelf", label: "In the margins", number: "04" },
] as const;

export type Room = (typeof rooms)[number]["id"];
export const spotifyProfileUrl = "https://open.spotify.com/user/31vht6j3czoon23ocgx3gj75cu5y";

export function roomId(value: unknown): Room | undefined {
  return rooms.find((room) => room.id === value)?.id;
}

export function roomHref(room: Room) {
  return room === "gallery" ? "/after-hours" : `/after-hours?room=${room}`;
}
