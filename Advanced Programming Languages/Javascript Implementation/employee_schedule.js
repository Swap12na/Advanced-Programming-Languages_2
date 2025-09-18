

const prompt = require('prompt-sync')({ sigint: true });

// 1. Input and Storage
const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const shifts = ["Morning", "Afternoon", "Evening"];

const numEmployees = parseInt(prompt("Enter number of employees: "));
const employees = [];

for (let i = 0; i < numEmployees; i++) {
    const name = prompt(`Enter employee name: `);
    console.log(`Enter preferred shifts for ${name} (Morning/Afternoon/Evening) for each day:`);
    const preferences = {};
    for (let day of daysOfWeek) {
        let pref = prompt(`  ${day}: `).trim();
        pref = pref.charAt(0).toUpperCase() + pref.slice(1).toLowerCase();
        if (!shifts.includes(pref)) pref = "Morning";
        preferences[day] = pref;
    }
    employees.push({ name: name, preferences: preferences, daysAssigned: 0 });
}

// 2. Scheduling Logic
// Initialize schedule
const schedule = {};
for (let day of daysOfWeek) {
    schedule[day] = {};
    for (let shift of shifts) {
        schedule[day][shift] = [];
    }
}

// Function to assign employee to a shift
function assignEmployee(employee, day, shift) {
    if (employee.daysAssigned < 5 && !schedule[day][shift].includes(employee.name)) {
        schedule[day][shift].push(employee.name);
        employee.daysAssigned++;
        return true;
    }
    return false;
}

// First pass: assign preferred shifts
for (let employee of employees) {
    for (let day of daysOfWeek) {
        assignEmployee(employee, day, employee.preferences[day]);
    }
}

// Second pass: ensure minimum 2 employees per shift
for (let day of daysOfWeek) {
    for (let shift of shifts) {
        while (schedule[day][shift].length < 2) {
            const eligible = employees.filter(e => e.daysAssigned < 5 && !schedule[day][shift].includes(e.name));
            if (eligible.length === 0) break;
            const chosen = eligible[Math.floor(Math.random() * eligible.length)];
            assignEmployee(chosen, day, shift);
        }
    }
}

// Third pass: resolve conflicts (if any employee is unassigned for a day)
for (let employee of employees) {
    for (let i = 0; i < daysOfWeek.length; i++) {
        const day = daysOfWeek[i];
        const assignedShifts = shifts.filter(shift => schedule[day][shift].includes(employee.name));
        if (assignedShifts.length === 0 && employee.daysAssigned < 5) {
            const availableShifts = shifts.filter(shift => schedule[day][shift].length < 3);
            if (availableShifts.length > 0) {
                const chosenShift = availableShifts[Math.floor(Math.random() * availableShifts.length)];
                assignEmployee(employee, day, chosenShift);
            } else if (i + 1 < daysOfWeek.length) {
                const nextDay = daysOfWeek[i + 1];
                const availableShiftsNext = shifts.filter(shift => schedule[nextDay][shift].length < 3);
                if (availableShiftsNext.length > 0) {
                    const chosenShift = availableShiftsNext[Math.floor(Math.random() * availableShiftsNext.length)];
                    assignEmployee(employee, nextDay, chosenShift);
                }
            }
        }
    }
}

//  4. Output: Display the schedule 
console.log("\n--- Final Employee Schedule for the Week ---\n");
for (let day of daysOfWeek) {
    console.log(`${day}:`);
    for (let shift of shifts) {
        console.log(`  ${shift}: ${schedule[day][shift].join(", ")}`);
    }
    console.log("");
}
