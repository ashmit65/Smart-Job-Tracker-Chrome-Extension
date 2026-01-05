const saveBtn = document.getElementById("saveJobBtn");
const jobList = document.getElementById("jobList");

// Load jobs
chrome.storage.local.get(["jobs"], (result) => {
  renderJobs(result.jobs || []);
});

// Save job
saveBtn.addEventListener("click", () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs[0];

    const job = {
      title: tab.title || "Unknown Job Title",
      company: "Unknown Company",
      url: tab.url || "",
      status: "Saved",
      date: new Date().toLocaleDateString()
    };

    chrome.storage.local.get(["jobs"], (result) => {
      const jobs = result.jobs || [];
      jobs.unshift(job);

      chrome.storage.local.set({ jobs }, () => {
        renderJobs(jobs);
      });
    });
  });
});

// Render jobs
function renderJobs(jobs) {
  jobList.innerHTML = "";

  if (jobs.length === 0) {
    jobList.innerHTML = "<p>No jobs saved yet</p>";
    return;
  }

  jobs.forEach((job, index) => {
    const card = document.createElement("div");
    card.className = "job-card";

    card.innerHTML = `
      <div class="job-title">${job.title || "Untitled Job"}</div>
      <div class="company">${job.company || "Unknown Company"}</div>

      <a href="${job.url}" target="_blank">Open Job</a>

      <select data-index="${index}">
        <option ${job.status === "Saved" ? "selected" : ""}>Saved</option>
        <option ${job.status === "Applied" ? "selected" : ""}>Applied</option>
        <option ${job.status === "Interview" ? "selected" : ""}>Interview</option>
        <option ${job.status === "Rejected" ? "selected" : ""}>Rejected</option>
      </select>

      <button class="delete-btn" data-index="${index}">Remove</button>
    `;

    jobList.appendChild(card);
  });

  attachListeners();
}

// Attach listeners
function attachListeners() {
  // Status change
  document.querySelectorAll("select").forEach((select) => {
    select.addEventListener("change", (e) => {
      const index = e.target.dataset.index;

      chrome.storage.local.get(["jobs"], (result) => {
        const jobs = result.jobs || [];
        jobs[index].status = e.target.value;
        chrome.storage.local.set({ jobs });
      });
    });
  });

  // Delete job
  document.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const index = e.target.dataset.index;

      chrome.storage.local.get(["jobs"], (result) => {
        const jobs = result.jobs || [];
        jobs.splice(index, 1);

        chrome.storage.local.set({ jobs }, () => {
          renderJobs(jobs);
        });
      });
    });
  });
}
