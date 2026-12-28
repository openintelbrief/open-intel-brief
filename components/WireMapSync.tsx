"use client";
import {createContext,useContext,useState,type Dispatch,type ReactNode,type SetStateAction} from "react";
import type {WireItem} from "@/lib/intel-wire";

const WireItemsContext=createContext<readonly WireItem[]>([]);
const WirePublishContext=createContext<Dispatch<SetStateAction<readonly WireItem[]>>|null>(null);

// Share the most recent feed response, not the headline selected by the carousel.
export function WireMapProvider({initialItems,children}:{initialItems:readonly WireItem[];children:ReactNode}){
 const [items,setItems]=useState(initialItems);
 return <WirePublishContext.Provider value={setItems}><WireItemsContext.Provider value={items}>{children}</WireItemsContext.Provider></WirePublishContext.Provider>;
}
export const useWireItems=()=>useContext(WireItemsContext);
export const usePublishWireItems=()=>useContext(WirePublishContext);
