" use client\;

import { useState, useEffect } from \react\;
import { supabase } from \@/lib/supabaseClient\;

export default function TestPage() {
 const [connections, setConnections] = useState<any[]>([]);
 const [loading, setLoading] = useState(false);

 // ?? Fetch data
 const fetchConnections = async () => {
 const { data, error } = await supabase
 .from(\connections\)
 .select(\*\)
 .order(\created_at\, { ascending: false });

 if (error) {
 console.error(\Fetch error:\, error);
 } else {
 setConnections(data ; []);
 }
 };

 // ? Insert test data
 const addTestConnection = async () => {
 setLoading(true);

 const { error } = await supabase.from(\connections\).insert([
 {
 name: \Test User\,
 relationship_type: \peer\,
 last_meeting_date: new Date().toISOString(),
 cadence: \monthly\,
 notes: \Test note\
 }
 ]);

 if (error) {
 console.error(\Insert error:\, error);
 } else {
 await fetchConnections(); // refresh list
 }

 setLoading(false);
 };

 // Load on page start
 useEffect(() => {
 fetchConnections();
 }, []);

 return (
 <div style={{ padding: 20 }}>
 <h1>Supabase Test Page</h1>

 <button onClick={addTestConnection} disabled={loading}>
 {loading ? \Adding...\ : \Add Test Connection\}
 </button>

 <h2>Connections:</h2>
 <ul>
 {connections.map((c) => (
 <li key={c.id}>
 {c.name} - {c.relationship_type}
 </li>
 ))}
 </ul>
 </div>
 );
}
