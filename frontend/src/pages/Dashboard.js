import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import axios from "axios";
import { API } from "@/App";
import { Plus, Trash2, Edit, Users, Home, LogOut } from "lucide-react";
import { getStoredPrograms, savePrograms } from "@/lib/storage";
import { useAuth } from "@/contexts/AuthContext";

export default function Dashboard() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [programs, setPrograms] = useState([]);
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTask, setNewTask] = useState({
    lesson: "",
    topic: "",
    duration: 30,
    day: "Pazartesi"
  });

  const profileId = localStorage.getItem("profileId");
  const userName = localStorage.getItem("userName");
  const userId = localStorage.getItem("userId");

  useEffect(() => {
    if (!profileId) {
      navigate("/program/create");
      return;
    }
    
    // Immediately hydrate from localStorage
    const storedPrograms = getStoredPrograms();
    if (storedPrograms && storedPrograms.length > 0) {
      setPrograms(storedPrograms);
      setSelectedProgram(storedPrograms[0]);
      setLoading(false);
    }
    
    // Then fetch from backend
    loadPrograms();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileId]);

  const loadPrograms = async () => {
    try {
      const res = await axios.get(`${API}/programs/${profileId}`);
      const fetchedPrograms = res.data;
      
      // Guard: Only update state/localStorage if backend returns non-empty data
      // This prevents overwriting existing localStorage data with empty responses
      if (Array.isArray(fetchedPrograms) && fetchedPrograms.length > 0) {
        setPrograms(fetchedPrograms);
        setSelectedProgram(fetchedPrograms[0]);
        
        // Update localStorage after successful fetch with actual data
        savePrograms(fetchedPrograms);
      }
      // If backend returns empty, keep the existing localStorage state (already hydrated on mount)
    } catch (error) {
      console.error("Error loading programs:", error);
      // On error, keep the localStorage data that was hydrated on mount
    } finally {
      setLoading(false);
    }
  };

  const toggleTaskComplete = async (taskId) => {
    const updatedTasks = selectedProgram.tasks.map(task =>
      task.id === taskId ? { ...task, completed: !task.completed } : task
    );

    try {
      await axios.put(`${API}/programs/${selectedProgram.id}`, {
        tasks: updatedTasks
      });
      
      const updatedProgram = { ...selectedProgram, tasks: updatedTasks };
      setSelectedProgram(updatedProgram);
      
      // Update localStorage
      const updatedPrograms = programs.map(p => 
        p.id === selectedProgram.id ? updatedProgram : p
      );
      setPrograms(updatedPrograms);
      savePrograms(updatedPrograms);
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  const addTask = async () => {
    if (!newTask.lesson.trim() || !newTask.topic.trim()) {
      alert("Ders ve konu alanları boş olamaz");
      return;
    }

    const task = {
      id: Date.now().toString(),
      lesson: newTask.lesson,
      topic: newTask.topic,
      duration: newTask.duration,
      day: newTask.day,
      completed: false
    };

    const updatedTasks = [...selectedProgram.tasks, task];

    try {
      await axios.put(`${API}/programs/${selectedProgram.id}`, {
        tasks: updatedTasks
      });
      
      const updatedProgram = { ...selectedProgram, tasks: updatedTasks };
      setSelectedProgram(updatedProgram);
      setNewTask({ lesson: "", topic: "", duration: 30, day: "Pazartesi" });
      setShowAddTask(false);
      
      // Update localStorage
      const updatedPrograms = programs.map(p => 
        p.id === selectedProgram.id ? updatedProgram : p
      );
      setPrograms(updatedPrograms);
      savePrograms(updatedPrograms);
    } catch (error) {
      console.error("Error adding task:", error);
    }
  };

  const deleteTask = async (taskId) => {
    const updatedTasks = selectedProgram.tasks.filter(task => task.id !== taskId);

    try {
      await axios.put(`${API}/programs/${selectedProgram.id}`, {
        tasks: updatedTasks
      });
      
      const updatedProgram = { ...selectedProgram, tasks: updatedTasks };
      setSelectedProgram(updatedProgram);
      
      // Update localStorage
      const updatedPrograms = programs.map(p => 
        p.id === selectedProgram.id ? updatedProgram : p
      );
      setPrograms(updatedPrograms);
      savePrograms(updatedPrograms);
    } catch (error) {
      console.error("Error deleting task:", error);
    }
  };

  const getTodaysTasks = () => {
    const today = new Date().toLocaleDateString('tr-TR', { weekday: 'long' });
    const dayMap = {
      'Pazartesi': 'Pazartesi',
      'Salı': 'Salı',
      'Çarşamba': 'Çarşamba',
      'Perşembe': 'Perşembe',
      'Cuma': 'Cuma',
      'Cumartesi': 'Cumartesi',
      'Pazar': 'Pazar'
    };
    
    return selectedProgram?.tasks.filter(task => task.day === dayMap[today] || task.day === today) || [];
  };

  const getProgress = () => {
    if (!selectedProgram || selectedProgram.tasks.length === 0) return 0;
    const completed = selectedProgram.tasks.filter(t => t.completed).length;
    return Math.round((completed / selectedProgram.tasks.length) * 100);
  };

  const groupTasksByDay = () => {
    const grouped = {};
    selectedProgram?.tasks.forEach(task => {
      if (!grouped[task.day]) {
        grouped[task.day] = [];
      }
      grouped[task.day].push(task);
    });
    return grouped;
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Yükleniyor...</div>;
  }

  if (!selectedProgram) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <p className="text-xl mb-4">Henüz program oluşturmadın</p>
        <Button onClick={() => navigate("/program/create")}>Program Oluştur</Button>
      </div>
    );
  }

  const todaysTasks = getTodaysTasks();
  const tasksByDay = groupTasksByDay();

  return (
    <div className="min-h-screen p-6 md:p-10">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-12">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-5xl font-extrabold text-gray-900 mb-3" data-testid="dashboard-title">
              Merhaba, {userName}! 👋
            </h1>
            <p className="text-lg text-gray-600 font-medium">
              {selectedProgram.exam_goal} • {selectedProgram.daily_hours} saat/gün
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => navigate("/")} className="shadow-sm hover:shadow-md transition-shadow" data-testid="btn-home">
              <Home className="h-4 w-4" />
            </Button>
            <Button variant="outline" onClick={() => navigate("/rooms")} className="shadow-sm hover:shadow-md transition-shadow" data-testid="btn-rooms">
              <Users className="mr-2 h-4 w-4" />
              Odalara Git
            </Button>
            <Button variant="outline" onClick={async () => { await logout(); navigate("/"); }} className="shadow-sm hover:shadow-md transition-shadow" data-testid="btn-logout">
              <LogOut className="mr-2 h-4 w-4" />
              Çıkış
            </Button>
          </div>
        </div>

        {/* Progress */}
        <Card className="mb-10 shadow-md border border-gray-200">
          <CardContent className="pt-6 pb-6">
            <div className="flex justify-between items-center mb-4">
              <span className="text-lg font-bold text-gray-800">Genel İlerleme</span>
              <span className="text-2xl font-extrabold text-primary" data-testid="progress-percentage">
                {getProgress()}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-5 shadow-inner">
              <div
                className="bg-gradient-to-r from-primary to-accent h-5 rounded-full transition-all duration-500 shadow-sm"
                style={{ width: `${getProgress()}%` }}
              ></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="max-w-7xl mx-auto grid md:grid-cols-5 gap-10">
        {/* Today's Tasks - MAIN FOCUS (3 columns) */}
        <Card className="md:col-span-3 border-2 border-primary/40 shadow-xl" data-testid="todays-tasks-card">
          <CardHeader className="pb-5">
            <CardTitle className="flex justify-between items-center text-3xl">
              <span className="text-primary font-extrabold">Bugün Yapılacaklar</span>
              <span className="text-lg font-bold text-gray-500">
                {todaysTasks.filter(t => t.completed).length}/{todaysTasks.length}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {todaysTasks.length === 0 ? (
              <p className="text-gray-500 text-center py-16 text-lg">Bugün için görev yok</p>
            ) : (
              <div className="space-y-5">
                {todaysTasks.map(task => (
                  <div
                    key={task.id}
                    className="flex items-start gap-4 p-5 rounded-xl border-2 hover:bg-gray-50 hover:border-primary/40 hover:shadow-md transition-all duration-200"
                    data-testid={`task-${task.id}`}
                  >
                    <Checkbox
                      checked={task.completed}
                      onCheckedChange={() => toggleTaskComplete(task.id)}
                      className="mt-1"
                      data-testid={`checkbox-${task.id}`}
                    />
                    <div className="flex-1">
                      <p className={`font-bold text-lg ${task.completed ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                        {task.lesson} - {task.topic}
                      </p>
                      <p className="text-sm text-gray-500 mt-1.5 font-medium">{task.duration} dakika</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteTask(task.id)}
                      className="hover:bg-red-50 transition-colors"
                      data-testid={`delete-${task.id}`}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Weekly Program - SECONDARY (2 columns) */}
        <Card className="md:col-span-2 shadow-md border border-gray-200" data-testid="weekly-program-card">
          <CardHeader className="pb-4">
            <CardTitle className="flex justify-between items-center text-lg">
              <span className="text-gray-700">Haftalık Program</span>
              <Dialog open={showAddTask} onOpenChange={setShowAddTask}>
                <DialogTrigger asChild>
                  <Button size="sm" variant="outline" className="shadow-sm hover:shadow-md transition-shadow" data-testid="btn-add-task">
                    <Plus className="h-4 w-4 mr-1" />
                    Ekle
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Yeni Görev Ekle</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="lesson">Ders</Label>
                      <Input
                        id="lesson"
                        value={newTask.lesson}
                        onChange={(e) => setNewTask({ ...newTask, lesson: e.target.value })}
                        placeholder="Örn: Matematik"
                        data-testid="input-new-lesson"
                      />
                    </div>
                    <div>
                      <Label htmlFor="topic">Konu</Label>
                      <Input
                        id="topic"
                        value={newTask.topic}
                        onChange={(e) => setNewTask({ ...newTask, topic: e.target.value })}
                        placeholder="Örn: İntegral"
                        data-testid="input-new-topic"
                      />
                    </div>
                    <div>
                      <Label htmlFor="duration">Süre (dakika)</Label>
                      <Input
                        id="duration"
                        type="number"
                        value={newTask.duration}
                        onChange={(e) => setNewTask({ ...newTask, duration: parseInt(e.target.value) || 30 })}
                        data-testid="input-new-duration"
                      />
                    </div>
                    <div>
                      <Label htmlFor="day">Gün</Label>
                      <select
                        id="day"
                        className="w-full p-2 border-2 rounded-lg"
                        value={newTask.day}
                        onChange={(e) => setNewTask({ ...newTask, day: e.target.value })}
                        data-testid="select-new-day"
                      >
                        <option>Pazartesi</option>
                        <option>Salı</option>
                        <option>Çarşamba</option>
                        <option>Perşembe</option>
                        <option>Cuma</option>
                        <option>Cumartesi</option>
                        <option>Pazar</option>
                      </select>
                    </div>
                    <Button onClick={addTask} className="w-full" data-testid="btn-save-task">
                      Kaydet
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
              {Object.keys(tasksByDay).length === 0 ? (
                <p className="text-gray-500 text-center py-8 text-sm">Henüz görev eklenmedi</p>
              ) : (
                Object.entries(tasksByDay).map(([day, tasks]) => (
                  <div key={day} className="border-b pb-4 last:border-b-0">
                    <h3 className="font-bold mb-3 text-gray-700 text-sm">{day}</h3>
                    <div className="space-y-2">
                      {tasks.map(task => (
                        <div
                          key={task.id}
                          className="flex justify-between items-center text-sm p-3 bg-gray-50 rounded-lg border hover:bg-gray-100 transition-colors"
                        >
                          <span className={task.completed ? 'line-through text-gray-400' : 'text-gray-700'}>
                            {task.lesson} - {task.topic}
                          </span>
                          <span className="text-gray-500 text-xs font-medium">{task.duration}dk</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
