// import { io } from 'socket.io-client';

// export function connectWS() {
//     return io('http://localhost:4600');
// }

import { io } from "socket.io-client";

export const connectWS = () => {
  return io("http://localhost:3000", {
    transports: ["websocket"],
  });
};