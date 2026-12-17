import type { ShelfEntry } from "./photo";

// Snapshot of the playlists displayed on Mahanmntz's public Spotify profile.
// Excludes Spotify's personalized Wrapped card. Published Sanity picks replace this snapshot.
const mosaic = (hashes: string) => `https://mosaic.scdn.co/300/${hashes}`;
const records = [
  ["3VC0SkBWIAT6E433VJeJuo", "With Survivors", mosaic("ab67616d00001e02837c22155086c0dd355ce698ab67616d00001e028a9fec464eb7f635cacbd33bab67616d00001e029c83119ced8a2dc20312ad06ab67616d00001e02ecf89d8a132289935fdfa399")],
  ["0gphMKz0c35FPyqgmbYwZB", "Being normal is great sometimes", mosaic("ab67616d00001e022019d9ffdf6aa6f2e9b4f92eab67616d00001e0252b7a585361c3ba3355ae766ab67616d00001e026397c692e37377e9ee343813ab67616d00001e02ecf89d8a132289935fdfa399")],
  ["1UiLyCqGxHwLijiDSRiCj2", "let me cook for you", mosaic("ab67616d00001e02159d70f11dcceb28fe9d2636ab67616d00001e02b2229a8fdf377abaf3652624ab67616d00001e02f8743d2c7812763f7f66e83bab67616d00001e02f9f3017134e713d6e8097b4f")],
  ["2n3405x3kk0SlpWlxS9vp8", "Iranam", mosaic("ab67616d00001e02605f5755c056010d968bc17fab67616d00001e0275598d705c0fc6d05fc50b0dab67616d00001e02dac57894845d7421be13a46eab67616d00001e02f6d3d5b32217480e28e37b32")],
  ["0Nn5UgGcjO8IkOcekIwC9Z", "Dead inside", mosaic("ab67616d00001e023dccd1b879675ac0ded236beab67616d00001e025c2d5ffa6b74e7dbfd2ceb0eab67616d00001e02bd1a52b3d5903ee01c216da0ab67616d00001e02e5ff1941799cd30cb2aa072b")],
  ["3DcTVnxSz5hBzGiGxVnhxV", "Elysium", mosaic("ab67616d00001e029c6332396dc6307ab7a90e99ab67616d00001e02c2bf0733685ce9984c84e1b8ab67616d00001e02d612003e37c4cdc82f39eda7ab67616d00001e02f10057ca50b3ac3fca58f593")],
  ["49ffAjOChmsTcRE9jr8qNo", "Catch the HALO", mosaic("ab67616d00001e021f6a2a40bb692936879db730ab67616d00001e027fcead687e99583072cc217bab67616d00001e028863bc11d2aa12b54f5aeb36ab67616d00001e02b0dd6a5cd1dec96c4119c262")],
  ["4wuS8uvG5uaHQesnVkW4Dd", "It’s about my sweet tormentor", mosaic("ab67616d00001e02123184d0a528bce3c64125eaab67616d00001e0238619dfbfbb0721b5c4bc78cab67616d00001e02dc4f07a2951a385b0e6240b0ab67616d00001e02f8eb474f3a2e1315cf975865")],
  ["2tIyvu6Xu3nXmEr4hhy9Q2", "Hyperion", mosaic("ab67616d00001e021f6a2a40bb692936879db730ab67616d00001e027fcead687e99583072cc217bab67616d00001e028863bc11d2aa12b54f5aeb36ab67616d00001e02de79f330bc297af3fae736da")],
  ["20QfERvPctxvfOCQ88CxU9", "Runaway", "https://image-cdn-ak.spotifycdn.com/image/ab67706c0000d72c111196aa34d79e146bdafc96"],
  ["5rBG9DEfR4G6oDjSAv3LsT", "Soundtrack", "https://i.scdn.co/image/ab67616d00001e0268e5e7cc9256ca8c0917a9dd"],
  ["4fhXjKYvFxcC2T91plxvXj", "Rock & Roll", mosaic("ab67616d00001e0243058ea096fa35ac33c43587ab67616d00001e0264167a22238ce39af0f4994dab67616d00001e0293848ef87060d8e65a011fe4ab67616d00001e02b66c23534dd78ff7d3da83b8")],
  ["4bx92SnH7Gzi17b9gvVBf3", "Mind Hypnosis", mosaic("ab67616d00001e02232aa0dd920cf4a2a38c89fcab67616d00001e02ae4969e6a76f0a1197f820e7ab67616d00001e02bb95b1defe2ccbe38431a0a3ab67616d00001e02fa0f41fc8bdecb320b8c8c64")],
  ["2cQGQmxSf3uCbv6re7bNEE", "Persian Old", mosaic("ab67616d00001e021270b3dc1b41f43c0c2b56d0ab67616d00001e025a5a17551681d84e596c15b7ab67616d00001e029a74ee59d34c9585d34f07bbab67616d00001e02db7b758a5bb21fa416955472")],
  ["6ij6Un4C9HMBvI3mV36fyl", "Sounds Like Me", mosaic("ab67616d00001e021e5e75dc1d878a0007cb6525ab67616d00001e02494fe15748de9a64c0e619d7ab67616d00001e0264fa1bda999f4fbd2b7c4bb7ab67616d00001e02bd1a52b3d5903ee01c216da0")],
  ["4bV858yc7tBbWhAbLknBC2", "Podcast", mosaic("ab67656300005f1f6f7e360758c6686f117ca453ab67656300005f1f8137d3630a6fe0a3e5662f56ab67656300005f1fdc599fbf01b8782c63b52eacab67656300005f1fdcaccea680d4b3a5d8489017")],
  ["45175bf0bJZF3uSltDLRMo", "Mazani(NorthOfIran)", mosaic("ab67616d00001e022386733cda77991cf1f45706ab67616d00001e02356702d6485b0da6cc5d7568ab67616d00001e027c3272e68cc5f4eb35ffcbbeab67616d00001e02d73a0a88353d1c43e948e3ee")],
  ["1gFgGYGrMoiPihKXnUxDym", "PersianDep", mosaic("ab67616d00001e024d5cbae4a1ebf28216bc5795ab67616d00001e028beca83726a03011f29bb867ab67616d00001e02a858561abf281b86afaaec44ab67616d00001e02b1ed25824ac9f71d10f23521")],
  ["5nKOiqrMDex21TjuBhYZo6", "ElectricDance", mosaic("ab67616d00001e021440ffaa43c53d65719e0150ab67616d00001e027915403db01c8f788e131b2fab67616d00001e02b852a616ae3a49a1f6b0f16eab67616d00001e02daa49aff0122043fb188c417")],
  ["1pX2JJzMyhyXd4cDjWm6fC", "PersianClassic", mosaic("ab67616d00001e0233567f620bf762e84f64caf0ab67616d00001e023e838efd99142c88a1ca82deab67616d00001e025e2fcdb6de04d38784c057a0ab67616d00001e027a356ec3388708a975a72e6e")],
  ["77QGQqqFlJZWBv4pUkEF5L", "Wordless", mosaic("ab67616d00001e020cb441fe223f29c1ae19df7dab67616d00001e024e8fc9f903790a9ed0c60b4fab67616d00001e02d1430224d631eaa5954f13c9ab67616d00001e02fb4aac6e97e78983ac5f6280")],
] as const;

export const publicPlaylists: ShelfEntry[] = records.map(([id, title, artworkUrl]) => {
  const sourceUrl = `https://open.spotify.com/playlist/${id}`;
  return { id: `spotify-${id}`, kind: "playlist", title, detail: "Spotify",
    link: sourceUrl, spotifyMatch: { title, sourceUrl, artworkUrl } };
});
