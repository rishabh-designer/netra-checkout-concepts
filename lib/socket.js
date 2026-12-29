// lib/socket.ts
import { RestURL } from "@/services/clientService";
import { io } from "socket.io-client";

const socket = io(RestURL);

export default socket;
