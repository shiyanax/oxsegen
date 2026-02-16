import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, DollarSign, Users, Activity, Package, Calendar, Download } from 'lucide-react';
import { OceanButton, OceanCard, OceanPageHeader, OceanBadge } from '../../../components/ocean';
import { financeApi } from '../../../lib/api/finances';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';
import { cn } from '../../../lib/utils/cn';

const COLORS = ['#00a6d7', '#4ade80', '#facc15', '#f87171', '#a78bfa'];

export default function ReportingPage() {
    const [loading, setLoading] = useState(true);
    const [revenueData, setRevenueData] = useState<any[]>([]);
    const [categoryData, setCategoryData] = useState<any[]>([]);

    useEffect(() => {
        // Mocking some data for the charts since we don't have a lot of DB data yet
        setRevenueData([
            { name: 'Mon', revenue: 2400 },
            { name: 'Tue', revenue: 1398 },
            { name: 'Wed', revenue: 9800 },
            { name: 'Thu', revenue: 3908 },
            { name: 'Fri', revenue: 4800 },
            { name: 'Sat', revenue: 13000 },
            { name: 'Sun', revenue: 11000 },
        ]);

        setCategoryData([
            { name: 'Dives', value: 4500 },
            { name: 'Courses', value: 3000 },
            { name: 'Rentals', value: 1200 },
            { name: 'Retail', value: 800 },
            { name: 'Other', value: 500 },
        ]);

        setLoading(false);
    }, []);

    return (
        <div className="space-y-6">
            <OceanPageHeader
                title="Financial Analytics"
                description="Real-time performance metrics and business intelligence"
                actions={
                    <OceanButton variant="secondary">
                        <Download className="mr-2 h-4 w-4" /> Download Report
                    </OceanButton>
                }
            />

            {/* Quick Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'Total Revenue', value: '$42,500', icon: DollarSign, trend: '+12.5%', trendType: 'up' },
                    { label: 'Active Bookings', value: '156', icon: Calendar, trend: '+8.2%', trendType: 'up' },
                    { label: 'New Customers', value: '42', icon: Users, trend: '-3.1%', trendType: 'down' },
                    { label: 'Avg. Order', value: '$272', icon: Activity, trend: '+5.0%', trendType: 'up' },
                ].map((stat, i) => (
                    <OceanCard key={i} className="p-4 md:p-6 flex flex-col gap-3">
                        <div className="flex justify-between items-start">
                            <div className="size-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-primary">
                                <stat.icon className="size-5" />
                            </div>
                            <OceanBadge variant={stat.trendType === 'up' ? 'primary' : 'destructive'} size="sm" className="bg-transparent border-0 px-0">
                                {stat.trendType === 'up' ? <TrendingUp className="size-3 mr-1" /> : <TrendingDown className="size-3 mr-1" />}
                                {stat.trend}
                            </OceanBadge>
                        </div>
                        <div>
                            <div className="text-[10px] uppercase font-bold tracking-widest text-white/30 mb-0.5">{stat.label}</div>
                            <div className="text-2xl font-mono font-bold text-white">{stat.value}</div>
                        </div>
                    </OceanCard>
                ))}
            </div>

            {/* Charts Row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <OceanCard className="p-6">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-lg font-bold text-white">Revenue Growth</h3>
                            <p className="text-xs text-white/40">Weekly revenue trends (USD)</p>
                        </div>
                        <select className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white outline-none">
                            <option>Last 7 Days</option>
                            <option>Last 30 Days</option>
                        </select>
                    </div>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={revenueData}>
                                <defs>
                                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#00a6d7" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#00a6d7" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                                <XAxis dataKey="name" stroke="#ffffff40" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#ffffff40" fontSize={12} tickLine={false} axisLine={false} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #ffffff10', borderRadius: '12px' }}
                                    itemStyle={{ color: '#00a6d7' }}
                                />
                                <Area type="monotone" dataKey="revenue" stroke="#00a6d7" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </OceanCard>

                <OceanCard className="p-6">
                    <h3 className="text-lg font-bold text-white mb-1">Revenue by Category</h3>
                    <p className="text-xs text-white/40 mb-8">Distribution of income streams</p>
                    <div className="h-[300px] w-full flex items-center">
                        <div className="w-1/2 h-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={categoryData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {categoryData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #ffffff10', borderRadius: '12px' }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="w-1/2 space-y-4">
                            {categoryData.map((item, i) => (
                                <div key={i} className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="size-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                                        <span className="text-xs text-white/60">{item.name}</span>
                                    </div>
                                    <span className="text-xs font-mono font-bold text-white">${item.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </OceanCard>
            </div>

            {/* Bottom Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <OceanCard className="lg:col-span-2 p-6">
                    <h3 className="text-lg font-bold text-white mb-6">Booking Utilization</h3>
                    <div className="h-[250px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={revenueData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                                <XAxis dataKey="name" stroke="#ffffff40" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#ffffff40" fontSize={12} tickLine={false} axisLine={false} />
                                <Tooltip
                                    cursor={{ fill: '#ffffff05' }}
                                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #ffffff10', borderRadius: '12px' }}
                                />
                                <Bar dataKey="revenue" fill="#00a6d7" radius={[4, 4, 0, 0]} barSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </OceanCard>

                <div className="space-y-4">
                    <OceanCard className="p-6 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="size-12 rounded-xl bg-amber-400/10 flex items-center justify-center text-amber-400">
                                <Package className="size-6" />
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-white">Low Stock Alert</h4>
                                <p className="text-xs text-white/40">3 items need reordering</p>
                            </div>
                        </div>
                        <OceanButton variant="secondary" size="sm">Manage</OceanButton>
                    </OceanCard>

                    <OceanCard className="p-6 bg-emerald-400/5 border-emerald-400/20">
                        <h4 className="text-sm font-bold text-emerald-400 mb-2 uppercase tracking-widest">Platform Note</h4>
                        <p className="text-xs text-white/60 leading-relaxed">
                            Your gear rental utilization is up 25% this week. Consider adding 2 more regulators to your fleet.
                        </p>
                    </OceanCard>
                </div>
            </div>
        </div>
    );
}
