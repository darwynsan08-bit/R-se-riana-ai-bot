const { spawn } = require("child_process");

function startProject() {
    const child = spawn("node", ["Zero.js"], {
        cwd: __dirname,
        stdio: "inherit",
        shell: false
    });

    child.on("error", (err) => {
        console.error("Failed to start Zero.js:", err);
    });

    child.on("close", (code) => {
        if (code === 2) {
            console.log("Restarting Project...");
            startProject();
        } else if (code !== 0) {
            console.log(`Zero.js exited with code ${code}`);
        }
    });
}

startProject();
