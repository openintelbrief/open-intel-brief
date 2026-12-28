"use client";
import {createContext,useContext,useState,type Dispatch,type ReactNode,type SetStateAction} from "react";
import type {WireItem} from "@/lib/intel-wire";

const ActiveWireContext=createContext<WireItem|null>(null);
const WirePublishContext=createContext<Dispatch<SetStateAction<WireItem|null>>|null>(null);

// One shared active report, fed by the existing wire rotation and refresh.
// No separate map polling, and no change to alert or heatmap calculations.
export function WireMapProvider({initialItem,children}:{initialItem:WireItem|null;children:ReactNode}){
 const [active,setActive]=useState<WireItem|null>(initialItem);
 return <WirePublishContext.Provider value={setActive}><ActiveWireContext.Provider value={active}>{children}</ActiveWireContext.Provider></WirePublishContext.Provider>;
}
export const useActiveWire=()=>useContext(ActiveWireContext);
export const usePublishActiveWire=()=>useContext(WirePublishContext);
