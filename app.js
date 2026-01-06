
// Theme Logic
const themeConfig = {
    dark: 'dark',
    light: 'light',
    storageKey: 'app-theme'
};

function initTheme() {
    const savedTheme = localStorage.getItem(themeConfig.storageKey);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme === themeConfig.dark || (!savedTheme && prefersDark)) {
        document.documentElement.classList.add(themeConfig.dark);
    } else {
        document.documentElement.classList.remove(themeConfig.dark);
    }
}

function toggleTheme() {
    const html = document.documentElement;
    const isDark = html.classList.contains(themeConfig.dark);

    if (isDark) {
        html.classList.remove(themeConfig.dark);
        localStorage.setItem(themeConfig.storageKey, themeConfig.light);
    } else {
        html.classList.add(themeConfig.dark);
        localStorage.setItem(themeConfig.storageKey, themeConfig.dark);
    }
    return !isDark; // return new state
}

// Profile Picture Logic
const profileConfig = {
    storageKey: 'user-profile-pic',
    defaultUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBSvQA1ClEstSkKWz5BSF3vy6pl6ZzgdxthIri9JmaONsH1EvkUjsO_GYH1G4ls0CjA815iIj5xRR1I7OtmmYYX7byqI983vpW0nGDz0pMQ-qfWSPhqq7eGwsivMxc7mYSI7ivF8KjYvmPtwxeRPeOwCApcpnAeyQUe1CdLz6qDr0KZqd8vHFVaS6t_xR9bSfuM44oSmPHTF9LM8COa-pLBlgI0xI2pe8SbYIdoDDmw3i-FrYHYkoMlJjVnkYwBznbvi2GPFv0yCEg'
};

function updateProfilePictures() {
    const savedPic = localStorage.getItem(profileConfig.storageKey);
    const url = savedPic || profileConfig.defaultUrl;

    document.querySelectorAll('.user-profile-pic').forEach(el => {
        el.style.backgroundImage = `url("${url}")`;
    });
}

// Run immediately
initTheme();

// Run on load to ensure elements exist
document.addEventListener('DOMContentLoaded', updateProfilePictures);

// Task Manager Logic
const TaskManager = {
    storageKey: 'app-tasks',

    init() {
        if (!localStorage.getItem(this.storageKey)) {
            const initialTasks = [
                {
                    id: '1',
                    title: 'Redesign Homepage Hero Section',
                    priority: 'High',
                    status: 'In Progress',
                    dueDate: '2023-10-24T17:00',
                    category: 'Work',
                    estimate: '2h',
                    description: "Update the hero image to use the new 3D assets and change the CTA button copy to 'Get Started Free'.",
                    messages: []
                },
                {
                    id: '2',
                    title: 'Grocery Shopping',
                    priority: 'Low',
                    status: 'Todo',
                    dueDate: '2023-10-25T10:00',
                    category: 'Personal',
                    estimate: '1h',
                    description: "Buy milk, eggs, bread, and vegetables.",
                    messages: []
                },
                {
                    id: '3',
                    title: 'Weekly Team Sync',
                    priority: 'Medium',
                    status: 'Todo',
                    dueDate: '2023-10-26T14:00',
                    category: 'Work',
                    estimate: '1h',
                    description: "Discuss project status and blockers.",
                    messages: []
                }
            ];
            localStorage.setItem(this.storageKey, JSON.stringify(initialTasks));
        }
    },

    getAll() {
        return JSON.parse(localStorage.getItem(this.storageKey)) || [];
    },

    getById(id) {
        const tasks = this.getAll();
        return tasks.find(t => t.id === id);
    },

    save(task) {
        const tasks = this.getAll();
        const existingIndex = tasks.findIndex(t => t.id === task.id);

        if (existingIndex >= 0) {
            tasks[existingIndex] = task;
        } else {
            tasks.unshift(task); // Add to top
        }

        localStorage.setItem(this.storageKey, JSON.stringify(tasks));
    },

    addMessage(taskId, text) {
        const tasks = this.getAll();
        const task = tasks.find(t => t.id === taskId);
        if (task) {
            if (!task.messages) task.messages = [];
            task.messages.push({
                text: text,
                timestamp: Date.now(),
                sender: 'You' // Could be dynamic if we had multi-user
            });
            localStorage.setItem(this.storageKey, JSON.stringify(tasks));
            return true;
        }
        return false;
    },

    addAttachment(taskId, fileData) {
        const tasks = this.getAll();
        const task = tasks.find(t => t.id === taskId);
        if (task) {
            if (!task.attachments) task.attachments = [];
            task.attachments.push({
                name: fileData.name,
                type: fileData.type,
                data: fileData.data, // Base64 Data URL
                timestamp: Date.now()
            });
            localStorage.setItem(this.storageKey, JSON.stringify(tasks));
            return true;
        }
        return false;
    },

    getNotifications() {
        const tasks = this.getAll();
        const notifications = [];
        const now = new Date();

        tasks.forEach(task => {
            const dueDate = new Date(task.dueDate);
            const isCompleted = task.status === 'Completed';

            // 1. Overdue (if not completed and past due)
            if (!isCompleted && dueDate < now) {
                const diffMs = now - dueDate;
                const diffMins = Math.floor(diffMs / 60000);
                const diffHrs = Math.floor(diffMins / 60);
                const diffDays = Math.floor(diffHrs / 24);

                let timeText = `${diffMins}m ago`;
                if (diffHrs > 0) timeText = `${diffHrs}h ago`;
                if (diffDays > 0) timeText = `${diffDays}d ago`;

                notifications.push({
                    id: `overdue-${task.id}`,
                    type: 'overdue',
                    title: 'Task Overdue',
                    message: `"${task.title}" was due ${timeText}.`,
                    time: timeText,
                    timestamp: dueDate.getTime(), // Sort using helpful date
                    link: `todo.html?id=${task.id}`
                });
            }

            // 2. Due Soon (if not completed and within 24h)
            const oneDay = 24 * 60 * 60 * 1000;
            if (!isCompleted && dueDate > now && (dueDate - now) < oneDay) {
                const diffMs = dueDate - now;
                const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));

                notifications.push({
                    id: `soon-${task.id}`,
                    type: 'soon',
                    title: 'Task Due Soon',
                    message: `"${task.title}" is due in ${diffHrs} hours.`,
                    time: `${diffHrs}h left`,
                    timestamp: now.getTime(),
                    link: `todo.html?id=${task.id}`
                });
            }

            // 3. Recently Completed (simple mock logic for now, or check messages?)
            if (isCompleted) {
                // For now, let's just show completed tasks as notifications if they were completed recently?
                // We don't track 'completedAt' yet. Let's skip for now to keep it clean.
            }
        });

        // 4. System Notification (Hardcoded for demo)
        const systemNotif = {
            id: 'system-update-1',
            type: 'system',
            title: 'System Update',
            message: 'Notifications are now live! Check here for overdue tasks and reminders.',
            time: 'Just now',
            timestamp: Date.now(),
            link: '#'
        };
        // Add if not too old? Always add for demo.
        notifications.push(systemNotif);

        // Sort by urgency (overdue, then soon, then system)
        return notifications.sort((a, b) => {
            if (a.type === 'overdue' && b.type !== 'overdue') return -1;
            if (a.type !== 'overdue' && b.type === 'overdue') return 1;
            if (a.type === 'soon' && b.type !== 'soon') return -1;
            if (a.type !== 'soon' && b.type === 'soon') return 1;
            return 0;
        });
    },

    injectDemoData() {
        const tasks = this.getAll();
        const hasOverdue = tasks.some(t => new Date(t.dueDate) < new Date() && t.status !== 'Completed');

        if (!hasOverdue) {
            // Add Overdue Task
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);

            this.save({
                id: 'demo-overdue',
                title: 'Review Quarterly Budget',
                priority: 'High',
                status: 'Todo',
                dueDate: yesterday.toISOString(),
                category: 'Work',
                estimate: '2h',
                description: 'This is an auto-generated demo task to show the Overdue alert.',
                messages: []
            });

            // Add Due Soon Task
            const soon = new Date();
            soon.setHours(soon.getHours() + 2);

            this.save({
                id: 'demo-soon',
                title: 'Team Standup',
                priority: 'Medium',
                status: 'Todo',
                dueDate: soon.toISOString(),
                category: 'Work',
                estimate: '15m',
                description: 'This is an auto-generated demo task to show the Due Soon alert.',
                messages: []
            });
        }
    }
};

// Initialize
TaskManager.init();
// Inject demo data so user sees alerts immediately
TaskManager.injectDemoData();

const ProfileManager = {
    storageKey: 'user_profile',

    defaults: {
        name: 'Alex Morgan',
        role: 'Product Designer',
        email: 'alex.m@example.com',
        phone: '+1 (555) 000-0000'
    },

    get() {
        return JSON.parse(localStorage.getItem(this.storageKey)) || this.defaults;
    },

    save(data) {
        const current = this.get();
        const updated = { ...current, ...data };
        localStorage.setItem(this.storageKey, JSON.stringify(updated));
        return updated;
    },

    getStats() {
        const tasks = TaskManager.getAll();
        const completed = tasks.filter(t => t.status === 'Completed').length;
        const pending = tasks.filter(t => t.status !== 'Completed').length;
        return { completed, pending };
    }
};
