import { publicPath } from "../publicPath";
export interface DemoTrack {
  id: string;
  title: string;
  genre: string;
  url: string;
}

export const demoTracks: readonly DemoTrack[] = [
  { id: "jazz", title: "Rusted Maid", genre: "Jazz", url: publicPath("/music/jazz.mp3") },
  {
    id: "house",
    title: "Deep House Loop",
    genre: "Deep house",
    url: publicPath("/music/house.mp3"),
  },
  { id: "rock", title: "Rock Song Short", genre: "Rock", url: publicPath("/music/rock.mp3") },
  {
    id: "classical",
    title: "Gymnopédie No. 1",
    genre: "Classical",
    url: publicPath("/music/classical.mp3"),
  },
];

export type PlaybackTrack = File | DemoTrack;
