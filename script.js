/**
 * Voting System Prototype
 * 
 * Now updated to support *real candidate images*.
 * Just place images in an /images folder and set image: "images/yourFile.jpg".
 */

const VotingApp = {

    // Candidate data (UPDATED with real images)
    candidates: [
        {
            id: 1,
            name: "Alex Banda",
            party: "Progressive Alliance",
            bio: "Former educator and community organizer with 10 years of public service experience.",
            votes: 0,
            image: "images/Candidate1.jpg"   // <-- REAL IMAGE
        },
        {
            id: 2,
            name: "M Phiri",
            party: "Unity Coalition",
            bio: "Business leader and advocate for economic development and small business growth.",
            votes: 0,
            image: "images/Candidate2.jpg"   // <-- REAL IMAGE
        },
        {
            id: 3,
            name: "James Musonda",
            party: "Future Forward",
            bio: "Technology entrepreneur focused on innovation and sustainable development.",
            votes: 0,
            image: "images/Candidate3.jpg"   // <-- REAL IMAGE
        }
    ],

    elements: {},

    init() {
        this.setupElements();
        this.checkAdminMode();
        this.loadVotes();
        this.renderCandidates();
        this.renderResults();
        this.setupEventListeners();
        this.checkVotingStatus();

        if (!this.isLocalStorageAvailable()) {
            this.showStatusMessage("LocalStorage is not available. Votes will only persist for this session.", "error");
        }
    },

    setupElements() {
        this.elements = {
            candidatesList: document.getElementById('candidates-list'),
            resultsContainer: document.getElementById('results-container'),
            adminPanel: document.getElementById('admin-panel'),
            resetButton: document.getElementById('reset-votes'),
            statusMessage: document.getElementById('status-message'),
            votingSection: document.getElementById('voting-section')
        };
    },

    checkAdminMode() {
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('admin') === 'true') {
            this.elements.adminPanel.style.display = 'block';
        }
    },

    loadVotes() {
        if (this.isLocalStorageAvailable()) {
            const storedVotes = localStorage.getItem('candidateVotes');
            const storedVotedFor = localStorage.getItem('userVotedFor');

            if (storedVotes) {
                const votesData = JSON.parse(storedVotes);
                this.candidates.forEach(candidate => {
                    if (votesData[candidate.id]) candidate.votes = votesData[candidate.id];
                });
            }

            if (storedVotedFor) {
                this.userVotedFor = parseInt(storedVotedFor);
            }
        }
    },

    saveVotes() {
        if (this.isLocalStorageAvailable()) {
            const votesData = {};
            this.candidates.forEach(c => votesData[c.id] = c.votes);

            localStorage.setItem('candidateVotes', JSON.stringify(votesData));

            if (this.userVotedFor) {
                localStorage.setItem('userVotedFor', this.userVotedFor.toString());
            }
        }
    },

    // UPDATED: Candidate cards now display real photos
    renderCandidates() {
        this.elements.candidatesList.innerHTML = '';

        this.candidates.forEach(candidate => {
            const card = this.createCandidateCard(candidate);
            this.elements.candidatesList.appendChild(card);
        });
    },

    // UPDATED: Replaced placeholder with <img>
    createCandidateCard(candidate) {
        const card = document.createElement('div');
        card.className = 'candidate-card';
        card.setAttribute('role', 'listitem');

        const hasVoted = this.userVotedFor === candidate.id;
        const isDisabled = this.userVotedFor && !hasVoted;

        card.innerHTML = `
            <div class="candidate-image">
                <img src="${candidate.image}" 
                     alt="Photo of ${candidate.name}" 
                     class="candidate-photo">
            </div>

            <div class="candidate-info">
                <h3 class="candidate-name">${candidate.name}</h3>
                <span class="candidate-party">${candidate.party}</span>
                <p class="candidate-bio">${candidate.bio}</p>

                ${hasVoted ? `
                    <div class="voted-indicator">
                        <span>✓ You Voted</span>
                    </div>` 
                : `
                    <button class="vote-btn" data-id="${candidate.id}" ${isDisabled ? "disabled" : ""}>
                        Vote
                    </button>
                `}
            </div>
        `;

        return card;
    },

    renderResults() {
        this.elements.resultsContainer.innerHTML = '';

        const totalVotes = this.getTotalVotes();

        this.candidates.forEach(candidate => {
            const percentage = totalVotes > 0 ? (candidate.votes / totalVotes) * 100 : 0;
            const roundedPercentage = Math.round(percentage * 10) / 10;

            const resultItem = document.createElement('div');
            resultItem.className = 'result-item';

            resultItem.innerHTML = `
                <div class="result-header">
                    <span class="candidate-name-result">${candidate.name}</span>
                    <span class="vote-count">${candidate.votes} votes</span>
                </div>

                <div class="percentage-bar-container">
                    <div class="percentage-bar" style="width: ${percentage}%"></div>
                </div>

                <div class="percentage-text">${roundedPercentage}%</div>
            `;

            this.elements.resultsContainer.appendChild(resultItem);
        });
    },

    setupEventListeners() {
        this.elements.candidatesList.addEventListener('click', (e) => {
            if (e.target.classList.contains('vote-btn')) {
                const id = parseInt(e.target.getAttribute('data-id'));
                this.castVote(id);
            }
        });

        this.elements.candidatesList.addEventListener('keydown', (e) => {
            if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('vote-btn')) {
                const id = parseInt(e.target.getAttribute('data-id'));
                this.castVote(id);
            }
        });

        if (this.elements.resetButton) {
            this.elements.resetButton.addEventListener('click', () => this.resetVotes());
        }
    },

    castVote(candidateId) {
        if (this.userVotedFor) {
            this.showStatusMessage("You have already voted.", "error");
            return;
        }

        const candidate = this.candidates.find(c => c.id === candidateId);
        if (!candidate) return;

        candidate.votes++;
        this.userVotedFor = candidateId;

        this.saveVotes();
        this.renderCandidates();
        this.renderResults();

        this.showStatusMessage(`Your vote for ${candidate.name} has been recorded!`, "success");
        this.announceResultsUpdate();
    },

    resetVotes() {
        this.candidates.forEach(c => c.votes = 0);
        this.userVotedFor = null;

        if (this.isLocalStorageAvailable()) {
            localStorage.removeItem('candidateVotes');
            localStorage.removeItem('userVotedFor');
        }

        this.renderCandidates();
        this.renderResults();

        this.showStatusMessage("All votes reset.", "info");
    },

    checkVotingStatus() {
        if (this.userVotedFor) {
            const c = this.candidates.find(c => c.id === this.userVotedFor);
            if (c) this.showStatusMessage(`You already voted for ${c.name}.`, "info");
        }
    },

    getTotalVotes() {
        return this.candidates.reduce((total, c) => total + c.votes, 0);
    },

    showStatusMessage(message, type) {
        this.elements.statusMessage.textContent = message;
        this.elements.statusMessage.className = `status-message ${type}`;

        setTimeout(() => {
            this.elements.statusMessage.textContent = '';
            this.elements.statusMessage.className = 'status-message';
        }, 5000);
    },

    announceResultsUpdate() {
        const total = this.getTotalVotes();
        const ann = document.createElement('div');
        ann.setAttribute('aria-live', 'polite');
        ann.className = 'sr-only';
        ann.textContent = `Results updated. Total votes: ${total}`;
        document.body.appendChild(ann);
        setTimeout(() => ann.remove(), 800);
    },

    isLocalStorageAvailable() {
        try {
            localStorage.setItem("test", "test");
            localStorage.removeItem("test");
            return true;
        } catch (e) {
            return false;
        }
    }
};

document.addEventListener('DOMContentLoaded', () => VotingApp.init());


function castVote(candidateId) {
    const docRef = db.collection("votes").doc(candidateId);

    docRef.update({
        count: firebase.firestore.FieldValue.increment(1)
    })
    .then(() => {
        showStatus("Vote cast successfully!", "success");
        loadResults();
    })
    .catch(error => {
        showStatus("Error voting: " + error.message, "error");
    });
}

function loadResults() {
    db.collection("votes").onSnapshot(snapshot => {
        const resultsContainer = document.getElementById("results-container");
        resultsContainer.innerHTML = "";

        snapshot.forEach(doc => {
            const data = doc.data();
            resultsContainer.innerHTML += `
                <div class="result-item">
                    <h3>${doc.id}</h3>
                    <p>Votes: ${data.count}</p>
                </div>
            `;
        });
    });
}

loadResults();



/*<script type="module">
  // Import the functions you need from the SDKs you need
  import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
  // TODO: Add SDKs for Firebase products that you want to use
  // https://firebase.google.com/docs/web/setup#available-libraries

  // Your web app's Firebase configuration
  const firebaseConfig = {
    apiKey: "AIzaSyBnsZrHMkWAjDni13rBor_pdQTV5MGIQh0",
    authDomain: "musu-elections-2024.firebaseapp.com",
    projectId: "musu-elections-2024",
    storageBucket: "musu-elections-2024.firebasestorage.app",
    messagingSenderId: "500974244472",
    appId: "1:500974244472:web:5dd46bb8dd7ac30e24538d"
  };

  // Initialize Firebase
  const app = initializeApp(firebaseConfig);
</script>
*/