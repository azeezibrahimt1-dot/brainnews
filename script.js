
    // =========================================================================
    // 1. FALLBACK DATA (Used if remote endpoints fail or are offline)
    // =========================================================================
    const FALLBACK_SCORES = [
      { league: "NBA", status: "4th 02:14", live: true, away: "BOS", awayScore: 108, home: "NYK", homeScore: 111 },
      { league: "NFL", status: "Final", live: false, away: "KC", awayScore: 27, home: "BUF", homeScore: 24 },
      { league: "EPL", status: "78'", live: true, away: "ARS", awayScore: 2, home: "LIV", homeScore: 2 },
      { league: "MLB", status: "Final", live: false, away: "LAD", awayScore: 6, home: "SD", homeScore: 3 },
      { league: "NHL", status: "2nd 09:40", live: true, away: "COL", awayScore: 3, home: "DAL", homeScore: 2 },
      { league: "F1", status: "Quali", live: false, away: "VER", awayScore: "P1", home: "NOR", homeScore: "P2" }
    ];

    const FALLBACK_STORIES = [
      {
        id: 1,
        sport: "Basketball",
        tag: "Courtside",
        title: "Late-Game Execution Lifts Knicks Past Celtics in Thrilling Fourth-Quarter Finish",
        summary: "Back-to-back stops and clutch perimeter shooting swung momentum in the final two minutes as New York held off a late Boston push.",
        body: "In a playoff-caliber showdown, both offenses traded blows for three quarters before tightening up defensively down the stretch. Key transition buckets and poised free-throw shooting sealed the result in front of a capacity crowd.",
        author: "Jordan Vance",
        time: "18m ago",
        gradient: "linear-gradient(135deg, #1d263b 0%, #7f1d1d 100%)"
      },
      {
        id: 2,
        sport: "Football",
        tag: "Gridiron",
        title: "Fourth-Down Gamble Pays Off as Chiefs Edge Bills in Weather-Tested Clash",
        summary: "An aggressive call near midfield kept a decisive fourth-quarter drive alive before a late field goal put the game away.",
        body: "With wind gusts dictating play-calling in the second half, disciplined rushing lanes and timely third-down conversions proved decisive. The defense closed out the final possession with a crucial sack.",
        author: "Maya Lin",
        time: "42m ago",
        gradient: "linear-gradient(135deg, #0f2942 0%, #1e40af 100%)"
      },
      {
        id: 3,
        sport: "Soccer",
        tag: "World Pitch",
        title: "Two-Goal Thriller Sees Arsenal and Liverpool Split Points in High-Tempo Draw",
        summary: "Rapid counterattacks and set-piece precision produced four goals before both sides settled for a hard-earned share of the spoils.",
        body: "High pressing from both managers forced quick turnovers in midfield, creating nonstop chances at either end. A second-half equalizer leveled the scoreline amid a frantic final fifteen minutes.",
        author: "Liam O'Connor",
        time: "1h ago",
        gradient: "linear-gradient(135deg, #143628 0%, #15803d 100%)"
      },
      {
        id: 4,
        sport: "Motorsports",
        tag: "BrainNews GP",
        title: "Pole Battle Tightens as Top Contenders Trim Hundredths in Final Sector",
        summary: "Tire warm-up timing and clean exits out of the final chicane separated the front row during a tense qualifying session.",
        body: "Drivers pushed right to track limits on their final flying laps as evening temperatures began to drop. Small balance adjustments in the middle sector made the difference heading into Sunday's grid.",
        author: "Elena Rostova",
        time: "2h ago",
        gradient: "linear-gradient(135deg, #27272a 0%, #b91c1c 100%)"
      },
      {
        id: 5,
        sport: "Baseball",
        tag: "Diamond",
        title: "Six Shutout Innings Anchor Dodgers' Series Opener Victory Over Padres",
        summary: "Sharp command of the breaking ball kept hitters off balance early while the middle of the order supplied timely extra-base hits.",
        body: "Working ahead in counts throughout the opening frames, the starting pitcher mixed location high and low to limit hard contact before handing a comfortable lead over to the bullpen.",
        author: "Devon Brooks",
        time: "3h ago",
        gradient: "linear-gradient(135deg, #1e293b 0%, #0369a1 100%)"
      },
      {
        id: 6,
        sport: "Tennis",
        tag: "Baseline",
        title: "Tiebreak Poise Carries Top Seed Into Championship Semifinal",
        summary: "Consistent first-serve percentage and deep crosscourt returns helped turn tight service games in straight sets.",
        body: "After trading breaks early in the second set, composure under pressure in the tiebreak allowed the top seed to dictate points from the baseline and close out the match cleanly.",
        author: "Sonia Patel",
        time: "4h ago",
        gradient: "linear-gradient(135deg, #312e81 0%, #6d28d9 100%)"
      }
    ];

    const FALLBACK_STANDINGS = [
      { team: "BrainNews United", w: 28, l: 9 },
      { team: "Metro Strikers", w: 26, l: 11 },
      { team: "Harbor City", w: 23, l: 14 },
      { team: "Summit Athletic", w: 20, l: 17 },
      { team: "Valley Rovers", w: 16, l: 21 }
    ];

    const VIDEOS = [
      { title: "Every Clutch Play From Tonight's Top Matchups", duration: "04:18", sport: "Highlights" },
      { title: "Film Room: How That Final Drive Unfolded", duration: "06:42", sport: "Breakdown" },
      { title: "Top 10 Plays of the Week on BrainNews Sports", duration: "03:25", sport: "Top 10" }
    ];

    // =========================================================================
    // 2. APPLICATION STATE & HELPERS
    // =========================================================================
    const state = {
      scores: [],
      stories: [],
      standings: [],
      activeSport: "All",
      searchQuery: "",
      usingFallback: false
    };

    function escapeHTML(value) {
      return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    }

    function compareScores(awayScore, homeScore) {
      const a = Number(awayScore);
      const h = Number(homeScore);
      if (Number.isNaN(a) || Number.isNaN(h) || a === h) {
        return { awayClass: "neutral", homeClass: "neutral" };
      }
      return a > h
        ? { awayClass: "winner", homeClass: "loser" }
        : { awayClass: "loser", homeClass: "winner" };
    }

    async function fetchWithTimeout(url, timeoutMs = 5000) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return await res.json();
      } finally {
        clearTimeout(timer);
      }
    }

    // =========================================================================
    // 3. ASYNCHRONOUS WEB FETCHERS (Live ESPN Public Scoreboard + News Wire)
    // =========================================================================
    async function fetchLiveScores() {
      // Fetches live NBA scoreboard from ESPN's public JSON endpoint and maps it
      const endpoint = "https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard";
      const data = await fetchWithTimeout(endpoint, 5000);
      const events = Array.isArray(data?.events) ? data.events : [];
      if (events.length === 0) throw new Error("No live events returned");

      return events.slice(0, 8).map((ev) => {
        const comp = ev.competitions?.[0];
        const competitors = comp?.competitors || [];
        const awayObj = competitors.find((c) => c.homeAway === "away") || competitors[1] || {};
        const homeObj = competitors.find((c) => c.homeAway === "home") || competitors[0] || {};
        const statusState = ev.status?.type?.state; // "pre", "in", "post"

        return {
          league: "NBA",
          status: ev.status?.type?.shortDetail || "Scheduled",
          live: statusState === "in",
          away: awayObj.team?.abbreviation || "AWY",
          awayScore: statusState === "pre" ? "-" : (awayObj.score ?? "0"),
          home: homeObj.team?.abbreviation || "HME",
          homeScore: statusState === "pre" ? "-" : (homeObj.score ?? "0")
        };
      });
    }

    async function fetchLiveStories() {
      // Fetches live sports headlines from ESPN's public news endpoint and normalizes them
      const sportsEndpoints = [
        { sport: "Basketball", tag: "Courtside", url: "https://site.api.espn.com/apis/site/v2/sports/basketball/nba/news?limit=3", gradient: "linear-gradient(135deg, #1d263b 0%, #7f1d1d 100%)" },
        { sport: "Football", tag: "Gridiron", url: "https://site.api.espn.com/apis/site/v2/sports/football/nfl/news?limit=2", gradient: "linear-gradient(135deg, #0f2942 0%, #1e40af 100%)" },
        { sport: "Soccer", tag: "World Pitch", url: "https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/news?limit=2", gradient: "linear-gradient(135deg, #143628 0%, #15803d 100%)" }
      ];

      const results = await Promise.allSettled(
        sportsEndpoints.map(async (cfg) => {
          const data = await fetchWithTimeout(cfg.url, 5000);
          const articles = Array.isArray(data?.articles) ? data.articles : [];
          return articles.map((art, idx) => ({
            id: `${cfg.sport}-${art.dataSourceIdentifier || idx}`,
            sport: cfg.sport,
            tag: cfg.tag,
            title: art.headline || "Breaking Sports Update",
            summary: art.description || "Tap to read the full story from the BrainNews Sports newsroom.",
            body: art.description || "Full coverage available via BrainNews Sports wire.",
            author: art.byline || "BrainNews Wire",
            time: art.published ? new Date(art.published).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "Just now",
            gradient: cfg.gradient
          }));
        })
      );

      const merged = results
        .filter((r) => r.status === "fulfilled")
        .flatMap((r) => r.value);

      if (merged.length === 0) throw new Error("All news endpoints failed");
      return merged;
    }

    async function syncAllData() {
      const statusEl = document.getElementById("feedStatus");
      const updatedEl = document.getElementById("lastUpdated");
      statusEl.innerHTML = `<span class="dot"></span><span>Syncing live sports feed...</span>`;

      const [scoresResult, storiesResult] = await Promise.allSettled([
        fetchLiveScores(),
        fetchLiveStories()
      ]);

      let fallbackCount = 0;

      if (scoresResult.status === "fulfilled") {
        state.scores = scoresResult.value;
      } else {
        state.scores = FALLBACK_SCORES;
        fallbackCount++;
      }

      if (storiesResult.status === "fulfilled") {
        state.stories = storiesResult.value;
      } else {
        state.stories = FALLBACK_STORIES;
        fallbackCount++;
      }

      state.standings = FALLBACK_STANDINGS;
      state.usingFallback = fallbackCount > 0;

      if (state.usingFallback) {
        statusEl.innerHTML = `<span class="dot fallback"></span><span>Offline / Cached Edition (Live API unreachable)</span>`;
      } else {
        statusEl.innerHTML = `<span class="dot"></span><span>Live Wire Connected</span>`;
      }

      updatedEl.textContent = `Updated ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}`;

      renderScores();
      renderNewsWire();
      renderFeed();
      renderStandings();
      renderVideos();
    }

    // =========================================================================
    // 4. UI RENDERERS
    // =========================================================================
    function renderScores() {
      const strip = document.getElementById("scoreStrip");
      const label = strip.querySelector(".score-strip-label");
      strip.innerHTML = "";
      strip.appendChild(label);

      state.scores.forEach((g) => {
        const { awayClass, homeClass } = compareScores(g.awayScore, g.homeScore);
        const card = document.createElement("div");
        card.className = "game-card";
        card.innerHTML = `
          <div class="game-meta">
            <span>${escapeHTML(g.league)}</span>
            <span class="${g.live ? "status-live" : ""}">${g.live ? "● " : ""}${escapeHTML(g.status)}</span>
          </div>
          <div class="team-row ${awayClass}">
            <span class="team-name">${escapeHTML(g.away)}</span>
            <span class="team-score">${escapeHTML(g.awayScore)}</span>
          </div>
          <div class="team-row ${homeClass}">
            <span class="team-name">${escapeHTML(g.home)}</span>
            <span class="team-score">${escapeHTML(g.homeScore)}</span>
          </div>
        `;
        strip.appendChild(card);
      });
    }

    function renderNewsWire() {
      const wire = document.getElementById("newsWire");
      wire.innerHTML = state.stories
        .slice(0, 4)
        .map(
          (s) => `
          <div class="wire-item">
            <div class="wire-tag">${escapeHTML(s.sport)} · ${escapeHTML(s.tag)}</div>
            <button type="button" class="wire-headline" data-story-id="${escapeHTML(s.id)}">${escapeHTML(s.title)}</button>
            <div class="wire-time">${escapeHTML(s.time)}</div>
          </div>
        `
        )
        .join("");
    }

    function renderFeed() {
      const heroCard = document.getElementById("heroCard");
      const storyGrid = document.getElementById("storyGrid");

      const filtered = state.stories.filter((story) => {
        const matchesSport = state.activeSport === "All" || story.sport === state.activeSport;
        const q = state.searchQuery.trim().toLowerCase();
        const matchesSearch =
          !q ||
          story.title.toLowerCase().includes(q) ||
          story.summary.toLowerCase().includes(q) ||
          story.sport.toLowerCase().includes(q);
        return matchesSport && matchesSearch;
      });

      if (filtered.length === 0) {
        heroCard.style.display = "none";
        storyGrid.innerHTML = `
          <div class="panel" style="grid-column: 1 / -1;">
            <strong>No matching stories found.</strong> Try clearing your search or selecting another sport.
          </div>
        `;
        return;
      }

      heroCard.style.display = "block";
      const [hero, ...rest] = filtered;

      heroCard.innerHTML = `
        <div class="hero-media" style="background: ${hero.gradient};">
          <div class="hero-content">
            <span class="category-pill">${escapeHTML(hero.sport)} · ${escapeHTML(hero.tag)}</span>
            <h1 class="hero-title">
              <a href="#story" data-story-id="${escapeHTML(hero.id)}">${escapeHTML(hero.title)}</a>
            </h1>
            <p class="hero-summary">${escapeHTML(hero.summary)}</p>
            <div class="hero-meta">By ${escapeHTML(hero.author)} · ${escapeHTML(hero.time)}</div>
          </div>
        </div>
      `;

      storyGrid.innerHTML = rest
        .map(
          (s) => `
          <article class="story-card">
            <div>
              <div class="story-thumb" style="background: ${s.gradient};">
                <span>${escapeHTML(s.sport)}</span>
                <span>${escapeHTML(s.tag)}</span>
              </div>
              <h2 class="story-title">
                <a href="#story" data-story-id="${escapeHTML(s.id)}">${escapeHTML(s.title)}</a>
              </h2>
              <p class="story-excerpt">${escapeHTML(s.summary)}</p>
            </div>
            <div class="story-footer">
              <span>${escapeHTML(s.author)}</span>
              <span>${escapeHTML(s.time)}</span>
            </div>
          </article>
        `
        )
        .join("");
    }

    function renderStandings() {
      const tbody = document.getElementById("standingsBody");
      tbody.innerHTML = state.standings
        .map((row) => {
          const total = row.w + row.l;
          const pct = total > 0 ? (row.w / total).toFixed(3).replace(/^0/, "") : ".000";
          return `
            <tr>
              <td><strong>${escapeHTML(row.team)}</strong></td>
              <td class="num">${escapeHTML(row.w)}</td>
              <td class="num">${escapeHTML(row.l)}</td>
              <td class="num"><strong>${pct}</strong></td>
            </tr>
          `;
        })
        .join("");
    }

    function renderVideos() {
      const list = document.getElementById("videoList");
      list.innerHTML = VIDEOS.map(
        (v) => `
          <div
            class="video-pick"
            data-modal-cat="${escapeHTML(v.sport)}"
            data-modal-title="${escapeHTML(v.title)}"
            data-modal-body="Streaming in 1080p on BrainNews Live+ (${escapeHTML(v.duration)}). Catch full game recaps, postgame press conferences, and studio analysis on demand."
          >
            <div class="play-box"></div>
            <div>
              <div class="video-title">${escapeHTML(v.title)}</div>
              <div class="video-dur">${escapeHTML(v.sport)} · ${escapeHTML(v.duration)}</div>
            </div>
          </div>
        `
      ).join("");
    }

    // =========================================================================
    // 5. MODAL & EVENT LISTENERS (Delegated, No Inline Handlers)
    // =========================================================================
    function openModal(category, title, bodyText) {
      document.getElementById("modalCategory").textContent = category;
      document.getElementById("modalTitle").textContent = title;
      document.getElementById("modalBody").innerHTML = bodyText
        .split("\n\n")
        .map((p) => `<p style="margin-bottom: 10px;">${escapeHTML(p)}</p>`)
        .join("");
      document.getElementById("modalBackdrop").classList.add("open");
    }

    function closeModal() {
      document.getElementById("modalBackdrop").classList.remove("open");
    }

    document.addEventListener("click", (e) => {
      const storyTrigger = e.target.closest("[data-story-id]");
      if (storyTrigger) {
        e.preventDefault();
        const id = storyTrigger.getAttribute("data-story-id");
        const story = state.stories.find((s) => String(s.id) === String(id));
        if (story) {
          openModal(
            `${story.sport} · ${story.tag}`,
            story.title,
            `${story.body}\n\nBy ${story.author} • ${story.time}`
          );
        }
        return;
      }

      const customModalTrigger = e.target.closest("[data-modal-title]");
      if (customModalTrigger) {
        e.preventDefault();
        openModal(
          customModalTrigger.getAttribute("data-modal-cat") || "BrainNews SPORTS",
          customModalTrigger.getAttribute("data-modal-title"),
          customModalTrigger.getAttribute("data-modal-body") || ""
        );
      }
    });

    document.querySelectorAll(".sport-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".sport-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.activeSport = btn.dataset.sport;
        renderFeed();
      });
    });

    document.getElementById("searchInput").addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderFeed();
    });

    document.getElementById("openWatchBtn").addEventListener("click", () => {
      openModal(
        "BrainNews Live+",
        "Watch Live Events & Studio Shows",
        "Stream live games, multi-angle replays, and daily debate shows with BrainNews Live+."
      );
    });

    document.getElementById("refreshScoresBtn").addEventListener("click", syncAllData);
    document.getElementById("closeModalBtn").addEventListener("click", closeModal);
    document.getElementById("modalBackdrop").addEventListener("click", (e) => {
      if (e.target.id === "modalBackdrop") closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModal();
    });

    // Initial load + automatic 60-second background refresh
    syncAllData();
    setInterval(syncAllData, 60000);