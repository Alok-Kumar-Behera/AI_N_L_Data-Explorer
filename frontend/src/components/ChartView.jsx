import {ResponsiveContainer,BarChart,Bar,LineChart,Line,AreaChart,Area,PieChart,Pie,Cell,ScatterChart,Scatter,XAxis,YAxis,CartesianGrid,Tooltip,Legend} from "recharts";
export default function ChartView({result}) {
 const rows=result?.rows||[]; if(!rows.length||result.chart_type==="none")return null;
 const data=rows.map((r,i)=>({label:r.label??r.column??String(i+1),value:Number(r.value??r.mean??0)}));
 const common=<><CartesianGrid strokeDasharray="3 3" stroke="#25334a"/><XAxis dataKey="label" stroke="#91a0b8" tick={{fontSize:11}}/><YAxis stroke="#91a0b8" tick={{fontSize:11}}/><Tooltip contentStyle={{background:"#101b2e",border:"1px solid #293a55",borderRadius:12}}/><Legend/></>;
 return <div className="chart-wrap"><ResponsiveContainer width="100%" height={300}>
 {result.chart_type==="line"?<LineChart data={data}>{common}<Line type="monotone" dataKey="value" stroke="#8b9cff" strokeWidth={3} dot={{r:4}}/></LineChart>:
 result.chart_type==="area"?<AreaChart data={data}>{common}<Area type="monotone" dataKey="value" stroke="#6ed7c2" fill="#6ed7c2" fillOpacity={.2}/></AreaChart>:
 result.chart_type==="pie"?<PieChart><Tooltip/><Pie data={data} dataKey="value" nameKey="label" outerRadius={105} label>{data.map((_,i)=><Cell key={i} fill={["#8b9cff","#6ed7c2","#f5b971","#d58cff","#ff8297"][i%5]}/>)}</Pie></PieChart>:
 result.chart_type==="scatter"?<ScatterChart><CartesianGrid stroke="#25334a"/><XAxis dataKey="label"/><YAxis dataKey="value"/><Tooltip/><Scatter data={data} fill="#8b9cff"/></ScatterChart>:
 <BarChart data={data}>{common}<Bar dataKey="value" fill="#8b9cff" radius={[7,7,0,0]}/></BarChart>}
 </ResponsiveContainer></div>;
}
