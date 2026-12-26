import type {Metadata} from 'next';
import IncidentDesk from '@/components/IncidentDesk';
export const metadata:Metadata={title:'Global incident reports'};
export default function IncidentsPage(){return <><div className="hero-row"><div><h1>Global incident reports</h1><p className="subtitle">Public-source cyber consequences, company incidents, shortages and civil disruption.</p></div></div><IncidentDesk/></>;}
