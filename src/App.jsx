import { useEffect, useMemo, useState } from "react";

const uid = () => {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2);
};

const quotes = [
  "Small wins become big changes.",
  "Discipline beats motivation.",
  "Start small. Finish strong.",
  "Do one hard thing today.",
  "You do not need to be perfect. You need to be consistent.",
  "Your future self is built by today’s choices.",
  "One focused hour can change your whole day.",
  "Do not wait to feel ready. Start and become ready.",
  "The goal is progress, not perfection.",
  "Every small win is proof you are becoming better."
];

const ranks = [
  { name: "Bronze", xp: 0 },
  { name: "Silver", xp: 500 },
  { name: "Gold", xp: 1500 },
  { name: "Platinum", xp: 4000 },
  { name: "Diamond", xp: 8000 },
  { name: "Master", xp: 15000 },
  { name: "Legend", xp: 30000 }
];

function createDefaultData() {
  return {
    loggedIn: false,
    onboarded: false,
    dark: false,
    xp: 0,
    streak: 1,
    mood: "Okay",
    energy: "Medium",
    badges: [],
    user: {
      name: "",
      age: "",
      goal: "All",
      wake: "7:00 AM",
      sleep: "10:30 PM",
      workoutDays: "3",
      coach: "Balanced"
    },
    tasks: [
      {
        id: uid(),
        title: "Add your first important task",
        category: "Personal",
        priority: "Important",
        difficulty: "Medium",
        duration: "30 min",
        notes: "",
        done: false,
        xp: 10
      }
    ],
    schedule: [
      { id: uid(), time: "7:00 AM", title: "Wake up", done: false },
      { id: uid(), time: "7:10 AM", title: "Morning quote + mindset", done: false },
      { id: uid(), time: "8:00 AM", title: "School / Work", done: false },
      { id: uid(), time: "12:00 PM", title: "Lunch / reset", done: false },
      { id: uid(), time: "4:00 PM", title: "Homework / priority task", done: false },
      { id: uid(), time: "5:30 PM", title: "Workout", done: false },
      { id: uid(), time: "6:30 PM", title: "Dinner", done: false },
      { id: uid(), time: "8:30 PM", title: "Notes / review", done: false },
      { id: uid(), time: "9:30 PM", title: "Night reflection", done: false },
      { id: uid(), time: "10:30 PM", title: "Sleep routine", done: false }
    ],
    workouts: [
      {
        id: uid(),
        exercise: "Bench Press",
        sets: "3",
        reps: "8",
        weight: "95",
        difficulty: "Medium",
        notes: "Start light and use good form.",
        done: false
      }
    ],
    challenges: [
      {
        id: uid(),
        fear: "Being uncomfortable",
        challenge: "Do one small thing you have been avoiding.",
        category: "Discipline",
        difficulty: "Easy",
        xp: 25,
        done: false
      }
    ],
    notes: [
      {
        id: uid(),
        title: "Important Reminder",
        category: "Important",
        body: "Write school notes, goals, workout notes, reminders, or ideas here.",
        pinned: true
      }
    ],
    reflections: [],
    rewards: [
      { id: uid(), title: "30 minutes gaming", cost: 500 },
      { id: uid(), title: "Favorite snack", cost: 1000 },
      { id: uid(), title: "Movie night", cost: 2500 },
      { id: uid(), title: "Buy something small", cost: 5000 }
    ]
  };
}

function loadData() {
  try {
    const saved = localStorage.getItem("levelup-planner-data");
    return saved ? JSON.parse(saved) : createDefaultData();
  } catch {
    return createDefaultData();
  }
}

function getAgeMode(age) {
  const n = Number(age);

  if (!n) {
    return {
      title: "General Mode",
      text: "Add your age so the app can adjust workouts, planning, and coaching."
    };
  }

  if (n < 13) {
    return {
      title: "Kid Mode",
      text: "Focus on school, sleep, simple habits, fun movement, and asking a parent before serious workouts."
    };
  }

  if (n >= 13 && n <= 17) {
    return {
      title: "Teen Mode",
      text: "Use beginner-friendly workouts, avoid ego lifting, focus on form, school, sleep, and steady progress."
    };
  }

  if (n >= 18 && n <= 29) {
    return {
      title: "Young Adult Mode",
      text: "You can use stronger routines, deeper focus blocks, and harder challenges if recovery is good."
    };
  }

  if (n >= 30 && n <= 49) {
    return {
      title: "Adult Mode",
      text: "Balance productivity, fitness, recovery, work/family responsibilities, and consistency."
    };
  }

  return {
    title: "Recovery-Focused Mode",
    text: "Prioritize mobility, safe training, recovery, health, and realistic daily planning."
  };
}

function getRank(xp) {
  let current = ranks[0];
  let next = ranks[1];

  for (let i = 0; i < ranks.length; i++) {
    if (xp >= ranks[i].xp) {
      current = ranks[i];
      next = ranks[i + 1] || ranks[i];
    }
  }

  const progress =
    current.name === next.name
      ? 100
      : Math.round(((xp - current.xp) / (next.xp - current.xp)) * 100);

  return {
    current,
    next,
    progress: Math.max(0, Math.min(100, progress))
  };
}

function taskXP(difficulty) {
  if (difficulty === "Easy") return 5;
  if (difficulty === "Medium") return 10;
  if (difficulty === "Hard") return 20;
  return 10;
}

function challengeXP(difficulty) {
  if (difficulty === "Easy") return 25;
  if (difficulty === "Medium") return 50;
  if (difficulty === "Hard") return 100;
  if (difficulty === "Extreme") return 200;
  return 25;
}

function navIcon(label) {
  const icons = {
    Home: "🏠",
    Planner: "📅",
    "AI Coach": "🤖",
    Workout: "🏋️",
    Challenges: "🛡️",
    Notes: "📝",
    Profile: "👤"
  };

  return icons[label] || "•";
}

export default function App() {
  const [data, setData] = useState(loadData);
  const [tab, setTab] = useState("Home");

  const quote = quotes[new Date().getDate() % quotes.length];
  const rank = useMemo(() => getRank(data.xp), [data.xp]);
  const ageMode = useMemo(() => getAgeMode(data.user.age), [data.user.age]);

  useEffect(() => {
    localStorage.setItem("levelup-planner-data", JSON.stringify(data));
    document.body.className = data.dark ? "dark" : "";
  }, [data]);

  function update(patch) {
    setData((prev) => ({ ...prev, ...patch }));
  }

  function updateUser(patch) {
    setData((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        ...patch
      }
    }));
  }

  function addXP(amount, badge) {
    setData((prev) => {
      const badges =
        badge && !prev.badges.includes(badge)
          ? [...prev.badges, badge]
          : prev.badges;

      return {
        ...prev,
        xp: prev.xp + amount,
        badges
      };
    });
  }

  function resetAll() {
    const yes = confirm("Delete all app data?");
    if (!yes) return;

    localStorage.removeItem("levelup-planner-data");
    setData(createDefaultData());
    setTab("Home");
  }

  if (!data.loggedIn) {
    return <Landing update={update} />;
  }

  if (!data.onboarded) {
    return <Onboarding data={data} update={update} updateUser={updateUser} />;
  }

  return (
    <div className="appShell">
      <header className="topbar">
        <div>
          <h2>LevelUp Planner</h2>
          <p>
            {ageMode.title}: {ageMode.text}
          </p>
        </div>

        <button className="ghostBtn" onClick={() => update({ dark: !data.dark })}>
          {data.dark ? "Light Mode" : "Dark Mode"}
        </button>
      </header>

      <main className="main">
        {tab === "Home" && (
          <HomePage
            data={data}
            update={update}
            addXP={addXP}
            quote={quote}
            rank={rank}
            ageMode={ageMode}
            setTab={setTab}
          />
        )}

        {tab === "Planner" && (
          <PlannerPage data={data} update={update} addXP={addXP} />
        )}

        {tab === "AI Coach" && (
          <CoachPage data={data} quote={quote} ageMode={ageMode} />
        )}

        {tab === "Workout" && (
          <WorkoutPage data={data} update={update} addXP={addXP} ageMode={ageMode} />
        )}

        {tab === "Challenges" && (
          <ChallengesPage data={data} update={update} addXP={addXP} />
        )}

        {tab === "Notes" && <NotesPage data={data} update={update} />}

        {tab === "Profile" && (
          <ProfilePage
            data={data}
            update={update}
            updateUser={updateUser}
            rank={rank}
            ageMode={ageMode}
            resetAll={resetAll}
          />
        )}
      </main>

      <nav className="nav">
        {["Home", "Planner", "AI Coach", "Workout", "Challenges", "Notes", "Profile"].map(
          (item) => (
            <button
              key={item}
              className={tab === item ? "active" : ""}
              onClick={() => setTab(item)}
            >
              <span>{navIcon(item)}</span>
              <small>{item}</small>
            </button>
          )
        )}
      </nav>
    </div>
  );
}

function Landing({ update }) {
  return (
    <div className="landing">
      <section className="hero">
        <div className="badge">Life planner + fitness + rewards</div>

        <h1>LevelUp Planner</h1>

        <h3>Plan your day. Face your fears. Build your body. Level up your life.</h3>

        <p>
          A clean daily planning app with full-day schedules, workouts, notes,
          challenges, reflection, XP, ranks, and an AI-style coach.
        </p>

        <div className="heroActions">
          <button className="primaryBtn" onClick={() => update({ loggedIn: true })}>
            Continue as Guest
          </button>

          <button className="secondaryBtn" onClick={() => update({ loggedIn: true })}>
            Continue with Google Demo
          </button>
        </div>

        <p className="tiny">
          Google sign-in is only a demo button for now. Real Google sign-in needs Firebase later.
        </p>
      </section>

      <section className="phonePreview">
        <div className="phoneCard">
          <p className="muted">Today</p>
          <h2>Good morning</h2>

          <div className="quoteBox">“Small wins become big changes.”</div>

          <h4>Top 3 Priorities</h4>
          <p>1. Finish homework</p>
          <p>2. Workout</p>
          <p>3. Clean room</p>

          <div className="xpBox">XP Today: 85 · Rank: Bronze</div>
        </div>
      </section>

      <section className="features">
        {[
          "Daily Planner",
          "AI Coach",
          "Workout Tracker",
          "Challenges",
          "Notes",
          "Rewards"
        ].map((item) => (
          <div className="featureCard" key={item}>
            <h3>{item}</h3>
            <p>Simple on the screen, powerful behind the scenes.</p>
          </div>
        ))}
      </section>
    </div>
  );
}

function Onboarding({ data, update, updateUser }) {
  return (
    <div className="onboarding">
      <section className="card wide">
        <h1>Set up your LevelUp plan</h1>
        <p className="muted">
          Your age helps the app adjust workouts, daily planning, and coaching.
        </p>

        <label>Name</label>
        <input
          value={data.user.name}
          onChange={(e) => updateUser({ name: e.target.value })}
          placeholder="Your name"
        />

        <label>Age</label>
        <input
          value={data.user.age}
          onChange={(e) => updateUser({ age: e.target.value })}
          placeholder="Example: 13"
          type="number"
        />

        <label>Main goal</label>
        <select
          value={data.user.goal}
          onChange={(e) => updateUser({ goal: e.target.value })}
        >
          <option>School</option>
          <option>Fitness</option>
          <option>Productivity</option>
          <option>Confidence</option>
          <option>All</option>
        </select>

        <label>Wake-up time</label>
        <input
          value={data.user.wake}
          onChange={(e) => updateUser({ wake: e.target.value })}
        />

        <label>Sleep time</label>
        <input
          value={data.user.sleep}
          onChange={(e) => updateUser({ sleep: e.target.value })}
        />

        <label>Workout days per week</label>
        <input
          value={data.user.workoutDays}
          onChange={(e) => updateUser({ workoutDays: e.target.value })}
          type="number"
        />

        <label>Coach style</label>
        <select
          value={data.user.coach}
          onChange={(e) => updateUser({ coach: e.target.value })}
        >
          <option>Balanced</option>
          <option>Chill</option>
          <option>Strict</option>
          <option>Gym Coach</option>
          <option>School Coach</option>
          <option>Motivational</option>
        </select>

        <button className="primaryBtn full" onClick={() => update({ onboarded: true })}>
          Enter App
        </button>
      </section>
    </div>
  );
}

function HomePage({ data, update, addXP, quote, rank, ageMode, setTab }) {
  const completedTasks = data.tasks.filter((t) => t.done).length;
  const totalTasks = Math.max(1, data.tasks.length);
  const taskScore = Math.round((completedTasks / totalTasks) * 70);
  const workoutScore = data.workouts.some((w) => w.done) ? 15 : 0;
  const reflectionScore = data.reflections.length > 0 ? 15 : 0;
  const dayScore = Math.min(100, taskScore + workoutScore + reflectionScore);

  function toggleSchedule(id) {
    update({
      schedule: data.schedule.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item
      )
    });
  }

  function completeTask(id, xp) {
    update({
      tasks: data.tasks.map((task) =>
        task.id === id ? { ...task, done: true } : task
      )
    });

    addXP(xp, "First Task");
  }

  function startMyDay() {
    const message =
      data.energy === "Low"
        ? "Low energy plan: one hard task, two easy tasks, light workout, and more breaks."
        : data.energy === "High"
          ? "High energy plan: full schedule, harder workout, and bonus challenge."
          : "Balanced plan: normal task load, regular workout, and reflection tonight.";

    alert(`Start My Day\n\nQuote: ${quote}\n\n${message}`);
  }

  return (
    <div className="page">
      <section className="dashboardHero">
        <div>
          <p className="muted lightText">Good morning, {data.user.name || "Champion"}</p>
          <h1>Today is your level-up day.</h1>
          <div className="quoteBox">“{quote}”</div>
        </div>

        <div className="rankCard">
          <h2>🏆 {rank.current.name}</h2>
          <p>{data.xp} XP</p>

          <div className="progress">
            <span style={{ width: `${rank.progress}%` }} />
          </div>

          <small>{rank.progress}% to {rank.next.name}</small>
        </div>
      </section>

      <section className="grid3">
        <Stat label="Today Score" value={`${dayScore}/100`} icon="⚡" />
        <Stat label="Streak" value={`${data.streak} day`} icon="🔥" />
        <Stat label="Age Mode" value={ageMode.title} icon="🧠" />
      </section>

      <section className="quickActions">
        <button onClick={startMyDay}>Start My Day</button>
        <button onClick={() => setTab("AI Coach")}>What Should I Do Now?</button>
        <button onClick={() => setTab("AI Coach")}>Fix My Day</button>
        <button onClick={() => setTab("Workout")}>Log Workout</button>
        <button onClick={() => setTab("Challenges")}>Face a Challenge</button>
        <button onClick={() => setTab("Notes")}>Write Note</button>
      </section>

      <section className="twoCol">
        <div className="card">
          <h2>Top 3 Priorities</h2>

          {data.tasks
            .filter((task) => !task.done)
            .slice(0, 3)
            .map((task) => (
              <div className="listItem" key={task.id}>
                <div>
                  <strong>{task.title}</strong>
                  <p>
                    {task.priority} · {task.category} · +{task.xp} XP
                  </p>
                </div>

                <button onClick={() => completeTask(task.id, task.xp)}>Done</button>
              </div>
            ))}

          {data.tasks.filter((task) => !task.done).length === 0 && (
            <p className="muted">All tasks finished. Great job.</p>
          )}
        </div>

        <div className="card">
          <h2>Mood Check</h2>

          <label>Mood</label>
          <select value={data.mood} onChange={(e) => update({ mood: e.target.value })}>
            <option>Tired</option>
            <option>Okay</option>
            <option>Good</option>
            <option>Locked In</option>
          </select>

          <label>Energy</label>
          <select value={data.energy} onChange={(e) => update({ energy: e.target.value })}>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>

          <p className="muted">{ageMode.text}</p>
        </div>
      </section>

      <section className="card">
        <h2>Full-Day Schedule</h2>

        {data.schedule.map((item) => (
          <div className={`timelineItem ${item.done ? "done" : ""}`} key={item.id}>
            <span>{item.time}</span>
            <p>{item.title}</p>
            <button onClick={() => toggleSchedule(item.id)}>
              {item.done ? "Undo" : "Done"}
            </button>
          </div>
        ))}
      </section>

      <ReflectionBox data={data} update={update} addXP={addXP} />
    </div>
  );
}

function PlannerPage({ data, update, addXP }) {
  const [task, setTask] = useState({
    title: "",
    category: "School",
    priority: "Important",
    difficulty: "Medium",
    duration: "30 min",
    notes: ""
  });

  const [block, setBlock] = useState({
    time: "",
    title: ""
  });

  function addTask() {
    if (!task.title.trim()) return;

    const xp = taskXP(task.difficulty);

    update({
      tasks: [
        ...data.tasks,
        {
          id: uid(),
          ...task,
          xp,
          done: false
        }
      ]
    });

    setTask({
      title: "",
      category: "School",
      priority: "Important",
      difficulty: "Medium",
      duration: "30 min",
      notes: ""
    });
  }

  function toggleTask(id, xp, done) {
    update({
      tasks: data.tasks.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task
      )
    });

    if (!done) addXP(xp, "First Task");
  }

  function addScheduleBlock() {
    if (!block.time.trim() || !block.title.trim()) return;

    update({
      schedule: [...data.schedule, { id: uid(), ...block, done: false }]
    });

    setBlock({ time: "", title: "" });
  }

  function applyTemplate(template) {
    const templates = {
      "School Day": [
        { time: "7:00 AM", title: "Wake up" },
        { time: "8:00 AM", title: "School" },
        { time: "4:00 PM", title: "Homework block" },
        { time: "7:00 PM", title: "Review notes" },
        { time: "9:30 PM", title: "Night reflection" }
      ],
      "Gym Day": [
        { time: "7:00 AM", title: "Wake up" },
        { time: "4:30 PM", title: "Pre-workout snack" },
        { time: "5:30 PM", title: "Workout" },
        { time: "7:00 PM", title: "Dinner / recovery" },
        { time: "9:30 PM", title: "Night reflection" }
      ],
      "Low Energy Day": [
        { time: "8:00 AM", title: "Easy start" },
        { time: "10:00 AM", title: "One important task" },
        { time: "2:00 PM", title: "Short reset walk" },
        { time: "6:00 PM", title: "Light workout or stretch" },
        { time: "9:00 PM", title: "Early reflection" }
      ]
    };

    const selected = templates[template] || templates["School Day"];

    update({
      schedule: selected.map((item) => ({
        id: uid(),
        time: item.time,
        title: item.title,
        done: false
      }))
    });
  }

  return (
    <div className="page">
      <h1>Planner</h1>

      <section className="twoCol">
        <div className="card">
          <h2>Add Task</h2>

          <input
            placeholder="Task title"
            value={task.title}
            onChange={(e) => setTask({ ...task, title: e.target.value })}
          />

          <label>Category</label>
          <select
            value={task.category}
            onChange={(e) => setTask({ ...task, category: e.target.value })}
          >
            {["School", "Work", "Gym", "Home", "Personal", "Health", "Family", "Money", "Fun"].map(
              (item) => (
                <option key={item}>{item}</option>
              )
            )}
          </select>

          <label>Priority</label>
          <select
            value={task.priority}
            onChange={(e) => setTask({ ...task, priority: e.target.value })}
          >
            {["Urgent", "Important", "Can Wait", "Optional"].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>

          <label>Difficulty</label>
          <select
            value={task.difficulty}
            onChange={(e) => setTask({ ...task, difficulty: e.target.value })}
          >
            {["Easy", "Medium", "Hard"].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>

          <input
            placeholder="Duration"
            value={task.duration}
            onChange={(e) => setTask({ ...task, duration: e.target.value })}
          />

          <textarea
            placeholder="Notes"
            value={task.notes}
            onChange={(e) => setTask({ ...task, notes: e.target.value })}
          />

          <button className="primaryBtn full" onClick={addTask}>
            Add Task
          </button>
        </div>

        <div className="card">
          <h2>Add Schedule Block</h2>

          <input
            placeholder="Time, example: 5:30 PM"
            value={block.time}
            onChange={(e) => setBlock({ ...block, time: e.target.value })}
          />

          <input
            placeholder="Title"
            value={block.title}
            onChange={(e) => setBlock({ ...block, title: e.target.value })}
          />

          <button className="primaryBtn full" onClick={addScheduleBlock}>
            Add Time Block
          </button>

          <h3>Templates</h3>

          {["School Day", "Gym Day", "Low Energy Day"].map((template) => (
            <button className="pill" key={template} onClick={() => applyTemplate(template)}>
              {template}
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>Tasks</h2>

        {data.tasks.map((task) => (
          <div className={`listItem ${task.done ? "done" : ""}`} key={task.id}>
            <div>
              <strong>{task.title}</strong>
              <p>
                {task.category} · {task.priority} · {task.difficulty} · {task.duration} · +{task.xp} XP
              </p>
              {task.notes && <p>{task.notes}</p>}
            </div>

            <div className="row">
              <button onClick={() => toggleTask(task.id, task.xp, task.done)}>
                {task.done ? "Undo" : "Done"}
              </button>

              <button
                onClick={() => update({ tasks: data.tasks.filter((x) => x.id !== task.id) })}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

function CoachPage({ data, quote, ageMode }) {
  const [response, setResponse] = useState("Choose a coach action.");
  const [message, setMessage] = useState("");

  function runCoach(action) {
    const unfinished = data.tasks.filter((task) => !task.done);
    const urgent = unfinished.find((task) => task.priority === "Urgent") || unfinished[0];

    const responses = {
      "Plan My Day": `Start with your top priority: ${
        urgent?.title || "add a task first"
      }. Then do your workout, one small habit, and reflection tonight.`,
      "Fix My Day":
        "Simplify your day. Move optional tasks to tomorrow. Keep one important task, one workout or health action, and night reflection.",
      "What Should I Do Now": urgent
        ? `Do this now: ${urgent.title}. Work for ${
            urgent.duration || "25 minutes"
          }, then take a short break.`
        : "Add one important task first, then I will tell you what to do next.",
      "Motivate Me": `${quote} You only need one small win to restart your momentum.`,
      "Break Down Task": urgent
        ? `Break "${urgent.title}" into 3 steps: start for 5 minutes, finish the easiest part, then complete one section.`
        : "Add a task and I can break it down.",
      "Make Workout": `${ageMode.title}: ${ageMode.text} Start with a warmup, 3 exercises, 2-3 sets each, and focus on form.`,
      "Face a Fear":
        "Make the fear smaller. Choose one tiny brave action today. You do not need to beat the whole fear at once.",
      Reflect:
        "Ask yourself: What went well? What stressed me out? What did I avoid? What can I improve tomorrow?",
      "Stop Procrastinating":
        "Do not aim for the whole task. Start with 5 minutes. Starting is the win.",
      "Build Tomorrow":
        "Tomorrow should include one priority, one workout or health action, one challenge, and one reflection."
    };

    setResponse(responses[action]);
  }

  function askCoach() {
    if (!message.trim()) return;

    setResponse(
      "LevelUp Coach: Start with one small action. If it is school, do 20 minutes first. If it is fitness, warm up and use good form. If it is emotional, write it down and choose one thing you can control."
    );

    setMessage("");
  }

  return (
    <div className="page">
      <h1>AI Coach</h1>
      <p className="muted">
        This is a free fake-AI coach for now. You can connect a real AI API later.
      </p>

      <section className="card">
        <h2>Coach Style: {data.user.coach}</h2>

        <div className="quickActions">
          {[
            "Plan My Day",
            "Fix My Day",
            "What Should I Do Now",
            "Motivate Me",
            "Break Down Task",
            "Make Workout",
            "Face a Fear",
            "Reflect",
            "Stop Procrastinating",
            "Build Tomorrow"
          ].map((item) => (
            <button key={item} onClick={() => runCoach(item)}>
              {item}
            </button>
          ))}
        </div>
      </section>

      <section className="chatBox">
        <h2>LevelUp Coach</h2>
        <p>{response}</p>
      </section>

      <section className="card">
        <h2>Ask Coach</h2>

        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell the coach what is going on..."
        />

        <button className="primaryBtn" onClick={askCoach}>
          Ask
        </button>
      </section>
    </div>
  );
}

function WorkoutPage({ data, update, addXP, ageMode }) {
  const [workout, setWorkout] = useState({
    exercise: "",
    sets: "3",
    reps: "8",
    weight: "",
    difficulty: "Medium",
    notes: ""
  });

  const totalVolume = data.workouts.reduce((sum, workout) => {
    const sets = Number(workout.sets) || 0;
    const reps = Number(workout.reps) || 0;
    const weight = Number(workout.weight) || 0;

    return sum + sets * reps * weight;
  }, 0);

  function addWorkout() {
    if (!workout.exercise.trim()) return;

    update({
      workouts: [...data.workouts, { id: uid(), ...workout, done: false }]
    });

    setWorkout({
      exercise: "",
      sets: "3",
      reps: "8",
      weight: "",
      difficulty: "Medium",
      notes: ""
    });
  }

  function toggleWorkout(id, done) {
    update({
      workouts: data.workouts.map((workout) =>
        workout.id === id ? { ...workout, done: !workout.done } : workout
      )
    });

    if (!done) addXP(50, "First Workout");
  }

  return (
    <div className="page">
      <h1>Workout</h1>

      <section className="card">
        <h2>{ageMode.title}</h2>
        <p>{ageMode.text}</p>
      </section>

      <section className="grid3">
        <Stat label="Workouts" value={data.workouts.length} icon="🏋️" />
        <Stat
          label="Completed"
          value={data.workouts.filter((w) => w.done).length}
          icon="✅"
        />
        <Stat label="Total Volume" value={`${totalVolume} lb`} icon="📈" />
      </section>

      <section className="twoCol">
        <div className="card">
          <h2>Log Workout</h2>

          <input
            placeholder="Exercise name"
            value={workout.exercise}
            onChange={(e) => setWorkout({ ...workout, exercise: e.target.value })}
          />

          <input
            placeholder="Sets"
            value={workout.sets}
            onChange={(e) => setWorkout({ ...workout, sets: e.target.value })}
          />

          <input
            placeholder="Reps"
            value={workout.reps}
            onChange={(e) => setWorkout({ ...workout, reps: e.target.value })}
          />

          <input
            placeholder="Weight"
            value={workout.weight}
            onChange={(e) => setWorkout({ ...workout, weight: e.target.value })}
          />

          <label>Difficulty</label>
          <select
            value={workout.difficulty}
            onChange={(e) => setWorkout({ ...workout, difficulty: e.target.value })}
          >
            <option>Easy</option>
            <option>Medium</option>
            <option>Hard</option>
          </select>

          <textarea
            placeholder="Notes"
            value={workout.notes}
            onChange={(e) => setWorkout({ ...workout, notes: e.target.value })}
          />

          <button className="primaryBtn full" onClick={addWorkout}>
            Add Workout
          </button>
        </div>

        <div className="card">
          <h2>Workout Tools</h2>
          <button className="pill" onClick={() => alert("Start your workout. Focus on form.")}>
            Start Workout
          </button>
          <button className="pill" onClick={() => alert("Rest 60-120 seconds between sets.")}>
            Rest Timer
          </button>
          <button className="pill" onClick={() => alert("Replace with a similar movement.")}>
            Replace Exercise
          </button>
          <button className="pill" onClick={() => alert("PR tracking can be upgraded later.")}>
            View PRs
          </button>
          <p className="muted">PR tracking and charts can be upgraded later.</p>
        </div>
      </section>

      <section className="card">
        <h2>Workout History</h2>

        {data.workouts.map((workout) => (
          <div className={`listItem ${workout.done ? "done" : ""}`} key={workout.id}>
            <div>
              <strong>{workout.exercise}</strong>
              <p>
                {workout.sets} sets · {workout.reps} reps · {workout.weight || 0} lb ·{" "}
                {workout.difficulty}
              </p>
              {workout.notes && <p>{workout.notes}</p>}
            </div>

            <button onClick={() => toggleWorkout(workout.id, workout.done)}>
              {workout.done ? "Undo" : "Complete"}
            </button>
          </div>
        ))}
      </section>
    </div>
  );
}

function ChallengesPage({ data, update, addXP }) {
  const [challenge, setChallenge] = useState({
    fear: "",
    challenge: "",
    category: "Discipline",
    difficulty: "Easy"
  });

  function addChallenge() {
    if (!challenge.challenge.trim()) return;

    const xp = challengeXP(challenge.difficulty);

    update({
      challenges: [...data.challenges, { id: uid(), ...challenge, xp, done: false }]
    });

    setChallenge({
      fear: "",
      challenge: "",
      category: "Discipline",
      difficulty: "Easy"
    });
  }

  function toggleChallenge(id, xp, done) {
    update({
      challenges: data.challenges.map((challenge) =>
        challenge.id === id ? { ...challenge, done: !challenge.done } : challenge
      )
    });

    if (!done) addXP(xp, "Fear Breaker");
  }

  return (
    <div className="page">
      <h1>Challenges</h1>

      <section className="twoCol">
        <div className="card">
          <h2>Add Fear / Challenge</h2>

          <input
            placeholder="Fear, example: talking to people"
            value={challenge.fear}
            onChange={(e) => setChallenge({ ...challenge, fear: e.target.value })}
          />

          <input
            placeholder="Challenge, example: say hi to one person"
            value={challenge.challenge}
            onChange={(e) => setChallenge({ ...challenge, challenge: e.target.value })}
          />

          <label>Category</label>
          <select
            value={challenge.category}
            onChange={(e) => setChallenge({ ...challenge, category: e.target.value })}
          >
            {[
              "Social confidence",
              "Fitness",
              "School",
              "Discipline",
              "Mental toughness",
              "Personal growth"
            ].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>

          <label>Difficulty</label>
          <select
            value={challenge.difficulty}
            onChange={(e) => setChallenge({ ...challenge, difficulty: e.target.value })}
          >
            <option>Easy</option>
            <option>Medium</option>
            <option>Hard</option>
            <option>Extreme</option>
          </select>

          <button className="primaryBtn full" onClick={addChallenge}>
            Add Challenge
          </button>
        </div>

        <div className="card">
          <h2>Fear Ladder</h2>

          <ol className="ladder">
            <li>Think about the fear</li>
            <li>Try a tiny step</li>
            <li>Do a small challenge</li>
            <li>Do a harder challenge</li>
            <li>Face it fully</li>
          </ol>
        </div>
      </section>

      <section className="card">
        <h2>Your Challenges</h2>

        {data.challenges.map((challenge) => (
          <div className={`listItem ${challenge.done ? "done" : ""}`} key={challenge.id}>
            <div>
              <strong>{challenge.challenge}</strong>
              <p>
                Fear: {challenge.fear || "Not listed"} · {challenge.category} ·{" "}
                {challenge.difficulty} · +{challenge.xp} XP
              </p>
            </div>

            <button onClick={() => toggleChallenge(challenge.id, challenge.xp, challenge.done)}>
              {challenge.done ? "Undo" : "Complete"}
            </button>
          </div>
        ))}
      </section>
    </div>
  );
}

function NotesPage({ data, update }) {
  const [note, setNote] = useState({
    title: "",
    category: "Important",
    body: "",
    pinned: false
  });

  const [search, setSearch] = useState("");

  function addNote() {
    if (!note.title.trim() && !note.body.trim()) return;

    update({
      notes: [...data.notes, { id: uid(), ...note }]
    });

    setNote({
      title: "",
      category: "Important",
      body: "",
      pinned: false
    });
  }

  const filteredNotes = data.notes
    .filter((note) =>
      `${note.title} ${note.body} ${note.category}`
        .toLowerCase()
        .includes(search.toLowerCase())
    )
    .sort((a, b) => Number(b.pinned) - Number(a.pinned));

  return (
    <div className="page">
      <h1>Notes</h1>

      <section className="twoCol">
        <div className="card">
          <h2>Write Note</h2>

          <input
            placeholder="Title"
            value={note.title}
            onChange={(e) => setNote({ ...note, title: e.target.value })}
          />

          <label>Category</label>
          <select
            value={note.category}
            onChange={(e) => setNote({ ...note, category: e.target.value })}
          >
            {["Important", "School", "Workout", "Ideas", "Goals", "Personal"].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>

          <textarea
            placeholder="Write important stuff here..."
            value={note.body}
            onChange={(e) => setNote({ ...note, body: e.target.value })}
          />

          <label className="checkboxLabel">
            <input
              type="checkbox"
              checked={note.pinned}
              onChange={(e) => setNote({ ...note, pinned: e.target.checked })}
            />
            Pin note
          </label>

          <button className="primaryBtn full" onClick={addNote}>
            Save Note
          </button>
        </div>

        <div className="card">
          <h2>AI Note Tools</h2>
          <button className="pill" onClick={() => alert("Later upgrade: summarize this note.")}>
            Summarize Note
          </button>
          <button className="pill" onClick={() => alert("Later upgrade: turn note into tasks.")}>
            Turn Into Tasks
          </button>
          <button className="pill" onClick={() => alert("Later upgrade: turn note into schedule.")}>
            Turn Into Schedule
          </button>

          <p className="muted">These are placeholders until real AI is connected.</p>
        </div>
      </section>

      <section className="card">
        <h2>Your Notes</h2>

        <input
          placeholder="Search notes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {filteredNotes.map((note) => (
          <div className="noteCard" key={note.id}>
            <div className="between">
              <h3>
                {note.pinned ? "📌 " : ""}
                {note.title || "Untitled"}
              </h3>

              <button
                onClick={() =>
                  update({ notes: data.notes.filter((item) => item.id !== note.id) })
                }
              >
                Delete
              </button>
            </div>

            <p className="muted">{note.category}</p>
            <p>{note.body}</p>
          </div>
        ))}
      </section>
    </div>
  );
}

function ReflectionBox({ data, update, addXP }) {
  const [reflection, setReflection] = useState({
    good: "",
    stress: "",
    avoided: "",
    proud: "",
    improve: ""
  });

  function saveReflection() {
    const hasText = Object.values(reflection).some((value) => value.trim());

    if (!hasText) return;

    update({
      reflections: [
        ...data.reflections,
        {
          id: uid(),
          date: new Date().toLocaleDateString(),
          mood: data.mood,
          energy: data.energy,
          ...reflection
        }
      ]
    });

    addXP(20, "Night Reflection");

    setReflection({
      good: "",
      stress: "",
      avoided: "",
      proud: "",
      improve: ""
    });
  }

  return (
    <section className="card">
      <h2>Night Reflection</h2>

      <textarea
        placeholder="What went well today?"
        value={reflection.good}
        onChange={(e) => setReflection({ ...reflection, good: e.target.value })}
      />

      <textarea
        placeholder="What stressed you out?"
        value={reflection.stress}
        onChange={(e) => setReflection({ ...reflection, stress: e.target.value })}
      />

      <textarea
        placeholder="What did you avoid?"
        value={reflection.avoided}
        onChange={(e) => setReflection({ ...reflection, avoided: e.target.value })}
      />

      <textarea
        placeholder="What are you proud of?"
        value={reflection.proud}
        onChange={(e) => setReflection({ ...reflection, proud: e.target.value })}
      />

      <textarea
        placeholder="What can improve tomorrow?"
        value={reflection.improve}
        onChange={(e) => setReflection({ ...reflection, improve: e.target.value })}
      />

      <button className="primaryBtn" onClick={saveReflection}>
        Save Reflection +20 XP
      </button>
    </section>
  );
}

function ProfilePage({ data, update, updateUser, rank, ageMode, resetAll }) {
  return (
    <div className="page">
      <h1>Profile</h1>

      <section className="dashboardHero">
        <div className="card profileCard">
          <h2>{data.user.name || "Guest User"}</h2>
          <p>Age: {data.user.age || "Not set"}</p>
          <p>Goal: {data.user.goal}</p>
          <p>Coach: {data.user.coach}</p>
          <p>
            {ageMode.title}: {ageMode.text}
          </p>
        </div>

        <div className="rankCard">
          <h2>🏆 {rank.current.name}</h2>
          <p>{data.xp} XP</p>

          <div className="progress">
            <span style={{ width: `${rank.progress}%` }} />
          </div>

          <small>{rank.progress}% to {rank.next.name}</small>
        </div>
      </section>

      <section className="grid3">
        <Stat label="Tasks Done" value={data.tasks.filter((task) => task.done).length} icon="✅" />
        <Stat
          label="Workouts"
          value={data.workouts.filter((workout) => workout.done).length}
          icon="🏋️"
        />
        <Stat
          label="Challenges"
          value={data.challenges.filter((challenge) => challenge.done).length}
          icon="🛡️"
        />
      </section>

      <section className="twoCol">
        <div className="card">
          <h2>Badges</h2>

          {data.badges.length ? (
            data.badges.map((badge) => (
              <span className="badgeChip" key={badge}>
                {badge}
              </span>
            ))
          ) : (
            <p className="muted">No badges yet.</p>
          )}
        </div>

        <div className="card">
          <h2>Reward Shop</h2>

          {data.rewards.map((reward) => (
            <div className="listItem" key={reward.id}>
              <strong>{reward.title}</strong>
              <p>{reward.cost} XP</p>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>Edit Setup</h2>

        <label>Name</label>
        <input value={data.user.name} onChange={(e) => updateUser({ name: e.target.value })} />

        <label>Age</label>
        <input
          value={data.user.age}
          type="number"
          onChange={(e) => updateUser({ age: e.target.value })}
        />

        <label>Coach Style</label>
        <select value={data.user.coach} onChange={(e) => updateUser({ coach: e.target.value })}>
          <option>Balanced</option>
          <option>Chill</option>
          <option>Strict</option>
          <option>Gym Coach</option>
          <option>School Coach</option>
          <option>Motivational</option>
        </select>
      </section>

      <section className="card">
        <h2>Settings</h2>

        <button className="secondaryBtn" onClick={() => update({ loggedIn: false })}>
          Sign Out
        </button>

        <button className="dangerBtn" onClick={resetAll}>
          Delete All Data
        </button>
      </section>
    </div>
  );
}

function Stat({ icon, label, value }) {
  return (
    <div className="stat">
      <span>{icon}</span>
      <p>{label}</p>
      <h3>{value}</h3>
    </div>
  );
}