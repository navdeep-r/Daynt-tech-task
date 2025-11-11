import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Tabs, TabsList, TabsTrigger } from '../components/ui/tabs';
import Papa from 'papaparse';
import { ResponsiveContainer, BarChart, Bar, AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { Upload, CheckCircle2, Activity, Calendar, TrendingUp, Award, Zap, Users } from 'lucide-react';

const RunnerDashboard = () => {
  const [data, setData] = useState(null);
  const [errors, setErrors] = useState([]);
  const [selectedPerson, setSelectedPerson] = useState('all');
  const [isUploading, setIsUploading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const validateAndParseCSV = (file) => {
    setIsUploading(true);
    setTimeout(() => {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          const validationErrors = [];
          const headers = results.meta.fields || [];
          const requiredHeaders = ['date', 'person', 'miles run'];
          const normalizedHeaders = headers.map(h => h.trim().toLowerCase());
          const missingHeaders = requiredHeaders.filter(h => !normalizedHeaders.includes(h));
          if (missingHeaders.length > 0) {
            validationErrors.push(`Missing required columns: ${missingHeaders.join(', ')}. Found: ${headers.join(', ')}`);
            setErrors(validationErrors);
            setData(null);
            setIsUploading(false);
            return;
          }

          const headerMap = {};
          headers.forEach(h => {
            const normalized = h.trim().toLowerCase();
            if (normalized === 'date') headerMap.date = h;
            if (normalized === 'person') headerMap.person = h;
            if (normalized === 'miles run') headerMap.miles = h;
          });

          const parsedData = [];
          results.data.forEach((row, index) => {
            const dateVal = row[headerMap.date]?.trim();
            const personVal = row[headerMap.person]?.trim();
            const milesVal = row[headerMap.miles]?.trim();

            if (!dateVal || !personVal || !milesVal) {
              validationErrors.push(`Row ${index + 2}: Missing data`);
              return;
            }

            const date = new Date(dateVal);
            if (isNaN(date.getTime())) {
              validationErrors.push(`Row ${index + 2}: Invalid date "${dateVal}"`);
              return;
            }

            const miles = parseFloat(milesVal);
            if (isNaN(miles) || miles < 0) {
              validationErrors.push(`Row ${index + 2}: Invalid miles "${milesVal}"`);
              return;
            }

            parsedData.push({
              date,
              dateStr: date.toISOString().split('T')[0],
              person: personVal,
              miles
            });
          });

          setTimeout(() => {
            if (validationErrors.length > 0) {
              setErrors(validationErrors);
              setData(null);
            } else if (parsedData.length === 0) {
              setErrors(['No valid data found in CSV']);
              setData(null);
            } else {
              setErrors([]);
              setData(parsedData);
              setShowSuccess(true);
              setTimeout(() => setShowSuccess(false), 3000);
            }
            setIsUploading(false);
          }, 600);
        },
        error: (error) => {
          setErrors([`Parse error: ${error.message}`]);
          setData(null);
          setIsUploading(false);
        }
      });
    }, 400);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) validateAndParseCSV(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) validateAndParseCSV(file);
  };

  const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = () => setIsDragging(false);

  const calculateMetrics = (dataSubset) => {
    if (!dataSubset || dataSubset.length === 0) return null;
    const miles = dataSubset.map(d => d.miles);
    return {
      total: miles.reduce((a, b) => a + b, 0),
      average: miles.reduce((a, b) => a + b, 0) / miles.length,
      min: Math.min(...miles),
      max: Math.max(...miles),
      count: miles.length
    };
  };

  const getPersons = () => (!data ? [] : [...new Set(data.map(d => d.person))].sort());
  const getFilteredData = () => (!data ? [] : (selectedPerson === 'all' ? data : data.filter(d => d.person === selectedPerson)));

  const getChartData = () => {
    const filtered = getFilteredData();
    if (selectedPerson === 'all') {
      const grouped = {};
      filtered.forEach(d => {
        if (!grouped[d.person]) grouped[d.person] = { person: d.person, totalMiles: 0, runs: 0 };
        grouped[d.person].totalMiles += d.miles;
        grouped[d.person].runs += 1;
      });
      return Object.values(grouped).map(g => ({ ...g, avgMiles: g.totalMiles / g.runs }));
    } else {
      return filtered.sort((a, b) => a.date - b.date);
    }
  };

  const persons = getPersons();
  const filteredData = getFilteredData();
  const metrics = calculateMetrics(filteredData);
  const chartData = getChartData();

  const MetricCard = ({ title, value, icon: Icon }) => (
    <div className="group relative overflow-hidden rounded-2xl bg-white p-6 shadow-lg">
      <div className="relative">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <div className="p-2 rounded-xl bg-indigo-500">
            <Icon className="w-4 h-4 text-white" />
          </div>
        </div>
        <p className="text-3xl font-bold text-gray-900">{value}</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-blue-50 to-pink-50 p-8">
      {showSuccess && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-3 bg-green-500 text-white px-6 py-4 rounded-2xl shadow-2xl">
          <CheckCircle2 className="w-5 h-5" />
          <span className="font-medium">Data loaded successfully!</span>
        </div>
      )}

      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10 slide-up">
          <div className="inline-flex items-center justify-center gap-3 mb-4">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 shadow-lg">
              <Activity className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold mb-2">Runner Analytics</h1>
          <p className="text-gray-600">Track progress, analyze performance</p>
        </div>

        <div className={`upload-zone mb-8 ${isDragging ? 'border-indigo-300' : ''}`} onDrop={handleDrop} onDragOver={handleDragOver} onDragLeave={handleDragLeave}>
          <Card className="border-2 border-dashed border-indigo-200 bg-white/70 backdrop-blur-xl overflow-hidden">
            <CardContent className="p-8 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-blue-600 mb-4">
                {isUploading ? <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" /> : <Upload className="w-7 h-7 text-white" />}
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">{isUploading ? 'Processing your data...' : 'Upload your running data'}</h3>
              <p className="text-gray-600 mb-6">Drop your CSV file here or click to browse</p>
              <label className="inline-block">
                <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" disabled={isUploading} />
                <span className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-indigo-600 to-blue-600 text-white font-medium rounded-xl cursor-pointer">
                  {isUploading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Upload className="w-4 h-4" />}
                  {isUploading ? 'Processing...' : 'Choose File'}
                </span>
              </label>
            </CardContent>
          </Card>
        </div>

        {errors.length > 0 && (
          <div className="mb-8 slide-up">
            <Alert className="mb-2 border-red-200 bg-red-50/80">
              <AlertDescription>
                <div className="font-semibold text-red-900 mb-3 text-lg">Validation Errors</div>
                <ul className="space-y-2">
                  {errors.map((err, i) => <li key={i} className="text-red-800">• {err}</li>)}
                </ul>
              </AlertDescription>
            </Alert>
          </div>
        )}

        {data && metrics && (
          <>
            <div className="mb-6">
              <Tabs value={selectedPerson} onValueChange={setSelectedPerson} className="w-full">
                <TabsList className="flex gap-2">
                  <TabsTrigger value="all" onClick={(v) => setSelectedPerson(v)} className={`px-4 py-2 rounded-xl ${selectedPerson==='all' ? 'bg-indigo-600 text-white' : 'bg-white'}`}>
                    <Users className="w-4 h-4 inline mr-2" />Overall
                  </TabsTrigger>
                  {persons.map(person => (
                    <TabsTrigger key={person} value={person} onClick={(v) => setSelectedPerson(v)} className={`px-4 py-2 rounded-xl ${selectedPerson===person ? 'bg-indigo-600 text-white' : 'bg-white'}`}>
                      {person}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <MetricCard title="Total Runs" value={metrics.count} icon={Calendar} />
              <MetricCard title="Average Miles" value={metrics.average.toFixed(2)} icon={TrendingUp} />
              <MetricCard title="Best Run" value={metrics.max.toFixed(2)} icon={Award} />
              <MetricCard title="Shortest Run" value={metrics.min.toFixed(2)} icon={Zap} />
            </div>

            <Card className="bg-white/70 backdrop-blur-xl shadow-xl border-0 overflow-hidden chart-container mb-8">
              <CardHeader className="border-b border-gray-100 p-4">
                <CardTitle>{selectedPerson === 'all' ? 'Performance Overview' : `${selectedPerson}'s Progress`}</CardTitle>
                <CardDescription>{selectedPerson === 'all' ? 'Compare running statistics across all athletes' : 'Track your running journey over time'}</CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <div style={{ width: '100%', height: 400 }}>
                  <ResponsiveContainer width="100%" height={400}>
                    {selectedPerson === 'all' ? (
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis dataKey="person" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="totalMiles" fill="#6366f1" name="Total Miles" />
                        <Bar dataKey="avgMiles" fill="#a855f7" name="Avg Miles" />
                      </BarChart>
                    ) : (
                      <AreaChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis dataKey="dateStr" />
                        <YAxis />
                        <Tooltip />
                        <Area type="monotone" dataKey="miles" stroke="#6366f1" fill="#c7d2fe" name="Miles Run" />
                      </AreaChart>
                    )}
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/70 backdrop-blur-xl shadow-xl border-0 overflow-hidden mb-8">
              <CardHeader className="border-b border-gray-100 p-4">
                <CardTitle>Run Details</CardTitle>
                <CardDescription>Complete record of all running activities</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50/50 border-b border-gray-200">
                      <tr>
                        <th className="text-left p-4 font-semibold text-gray-700">Date</th>
                        <th className="text-left p-4 font-semibold text-gray-700">Athlete</th>
                        <th className="text-right p-4 font-semibold text-gray-700">Distance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredData.sort((a,b)=>b.date-a.date).map((row,i)=> (
                        <tr key={i} className="table-row border-b border-gray-100 last:border-0">
                          <td className="p-4 text-gray-700">{row.dateStr}</td>
                          <td className="p-4"><span className="inline-flex items-center px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 font-medium">{row.person}</span></td>
                          <td className="p-4 text-right"><span className="font-semibold text-gray-900">{row.miles.toFixed(2)}</span><span className="text-gray-500 ml-1"> mi</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {!data && errors.length === 0 && !isUploading && (
          <Card className="bg-white/70 backdrop-blur-xl shadow-xl border-0 p-6">
            
            <CardContent>
              
              
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default RunnerDashboard;
