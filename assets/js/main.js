/* =========================================
   FRONTEND SCHOOL 025
   CODE SNIPPET COMPONENT
   MAIN APPLICATION
========================================= */

const CodeSnippetLesson = (() => {
    /* =========================================
       01. CONFIGURATION
    ========================================= */

    const CONFIG = {
        totalChecks: 4,
        menuBreakpoint: 950,
        previewTitle: "Code snippet preview",
    };

    /* =========================================
       02. ELEMENTS
    ========================================= */

    const elements = {};

    function cacheElements() {
        elements.body = document.body;

        // Navigation
        elements.sidebar = document.getElementById("sidebar");
        elements.menuToggle = document.getElementById("menuToggle");
        elements.sidebarOverlay = document.getElementById("sidebarOverlay");
        elements.navLinks = document.querySelectorAll(".nav-link");

        // Progress
        elements.progressPercent = document.getElementById("progressPercent");
        elements.sidebarProgressFill = document.getElementById(
            "sidebarProgressFill",
        );
        elements.progressMessage = document.getElementById("progressMessage");

        // Copy buttons
        elements.copyButtons = document.querySelectorAll("[data-copy]");

        // Playground
        elements.practiceCode = document.getElementById("practiceCode");
        elements.editorLineNumbers =
            document.getElementById("editorLineNumbers");
        elements.runPreview = document.getElementById("runPreview");
        elements.practicePreview = document.getElementById("practicePreview");

        // Checklist
        elements.checklistItems = document.querySelectorAll(
            "[data-progress-check]",
        );
        elements.checklistCount = document.getElementById("checklistCount");
        elements.lessonComplete = document.getElementById("lessonComplete");

        // Preview status
        elements.previewStatus = document.querySelector(".preview-footer");
    }

    /* =========================================
       03. COPY CODE
    ========================================= */

    async function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);

            return true;
        }

        // Fallback for environments without Clipboard API

        const temporaryTextarea = document.createElement("textarea");

        temporaryTextarea.value = text;

        temporaryTextarea.setAttribute("readonly", "");

        temporaryTextarea.style.position = "fixed";
        temporaryTextarea.style.opacity = "0";
        temporaryTextarea.style.pointerEvents = "none";

        document.body.appendChild(temporaryTextarea);

        temporaryTextarea.select();

        const successful = document.execCommand("copy");

        temporaryTextarea.remove();

        if (!successful) {
            throw new Error("Copy operation failed.");
        }

        return true;
    }

    function setCopyButtonState(button, copied) {
        const icon = button.querySelector("i");
        const label = button.querySelector("span");

        button.classList.toggle("copied", copied);

        if (icon) {
            icon.className = copied
                ? "fa-solid fa-check"
                : "fa-regular fa-copy";
        }

        if (label) {
            label.textContent = copied ? "Copied!" : "Copy code";
        }

        button.setAttribute("aria-label", copied ? "Code copied" : "Copy code");
    }

    async function handleCopy(button) {
        const targetId = button.dataset.copy;

        const target = document.getElementById(targetId);

        if (!target) {
            console.warn(`Copy target not found: ${targetId}`);
            return;
        }

        const originalLabel =
            button.querySelector("span")?.textContent || "Copy code";

        try {
            await copyText(target.textContent);

            setCopyButtonState(button, true);

            if (button._copyTimeout) {
                clearTimeout(button._copyTimeout);
            }

            button._copyTimeout = setTimeout(() => {
                setCopyButtonState(button, false);

                const label = button.querySelector("span");

                if (label) {
                    label.textContent = originalLabel;
                }

                button.setAttribute("aria-label", `Copy ${targetId}`);
            }, 1800);
        } catch (error) {
            console.error("Unable to copy code:", error);

            if (button.querySelector("span")) {
                button.querySelector("span").textContent = "Copy failed";
            }
        }
    }

    function initCopyButtons() {
        elements.copyButtons.forEach((button) => {
            button.addEventListener("click", () => {
                handleCopy(button);
            });
        });
    }

    /* =========================================
       04. EDITOR LINE NUMBERS
    ========================================= */

    function updateLineNumbers() {
        const source = elements.practiceCode.value;

        const lineCount = Math.max(1, source.split("\n").length);

        const numbers = Array.from(
            { length: lineCount },
            (_, index) => index + 1,
        );

        elements.editorLineNumbers.replaceChildren();

        numbers.forEach((number) => {
            const line = document.createElement("div");

            line.textContent = number;

            elements.editorLineNumbers.appendChild(line);
        });
    }

    function syncEditorScroll() {
        elements.editorLineNumbers.scrollTop = elements.practiceCode.scrollTop;
    }

    /* =========================================
       05. SANDBOXED HTML PREVIEW
    ========================================= */

    function createPreviewDocument(source) {
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">

    <meta
        http-equiv="Content-Security-Policy"
        content="default-src 'none'; style-src 'unsafe-inline'; img-src data:;"
    >

    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>${CONFIG.previewTitle}</title>

    <style>
        * {
            box-sizing: border-box;
        }

        html {
            color-scheme: dark;
        }

        body {
            margin: 0;
            padding: 22px;

            background: #0e1018;
            color: #e1e3ef;

            font-family: Arial, sans-serif;
            font-size: 14px;
            line-height: 1.7;
        }

        pre {
            max-width: 100%;
            margin: 0;

            overflow-x: auto;
            padding: 15px;

            border: 1px solid #292c3a;
            border-radius: 8px;

            background: #151925;
            color: #a9d9ef;

            font-family: monospace;
            font-size: 12px;
            line-height: 1.9;

            white-space: pre;
        }

        code {
            font-family: monospace;
        }

        p {
            color: #c5c7d5;
        }
    </style>
</head>

<body>
    ${source}
</body>
</html>`;
    }

    function setPreviewStatus(message, type = "success") {
        if (!elements.previewStatus) return;

        const icon =
            type === "error" ? "fa-circle-exclamation" : "fa-circle-check";

        const color = type === "error" ? "var(--red)" : "var(--green)";

        elements.previewStatus.replaceChildren();

        const status = document.createElement("span");

        const iconElement = document.createElement("i");

        iconElement.className = `fa-solid ${icon}`;

        iconElement.style.color = color;

        status.appendChild(iconElement);

        status.appendChild(document.createTextNode(` ${message}`));

        elements.previewStatus.appendChild(status);
    }

    function runPreview() {
        const source = elements.practiceCode.value;

        const iframe = document.createElement("iframe");

        iframe.title = CONFIG.previewTitle;

        // No scripts, same-origin access, or top navigation.
        iframe.setAttribute("sandbox", "");

        iframe.setAttribute("referrerpolicy", "no-referrer");

        iframe.loading = "eager";

        iframe.srcdoc = createPreviewDocument(source);

        elements.practicePreview.replaceChildren(iframe);

        setPreviewStatus("Preview updated");
    }

    function initPlayground() {
        updateLineNumbers();

        elements.practiceCode.addEventListener("input", () => {
            updateLineNumbers();
        });

        elements.practiceCode.addEventListener("scroll", () => {
            syncEditorScroll();
        });

        elements.runPreview.addEventListener("click", () => {
            runPreview();
        });

        // Show the initial HTML preview.
        runPreview();
    }

    /* =========================================
       06. LESSON PROGRESS
    ========================================= */

    function updateProgress() {
        const completed = [...elements.checklistItems].filter(
            (item) => item.checked,
        ).length;

        const total = elements.checklistItems.length;

        const percentage = total ? Math.round((completed / total) * 100) : 0;

        elements.checklistCount.textContent = `${completed} / ${total}`;

        elements.progressPercent.textContent = `${percentage}%`;

        elements.sidebarProgressFill.style.width = `${percentage}%`;

        if (percentage === 100) {
            elements.progressMessage.textContent =
                "All lesson objectives completed.";

            elements.lessonComplete.classList.add("visible");
        } else if (percentage >= 50) {
            elements.progressMessage.textContent =
                "Great progress. Keep going.";

            elements.lessonComplete.classList.remove("visible");
        } else if (percentage > 0) {
            elements.progressMessage.textContent = "You're making progress.";

            elements.lessonComplete.classList.remove("visible");
        } else {
            elements.progressMessage.textContent =
                "Start exploring the lesson.";

            elements.lessonComplete.classList.remove("visible");
        }
    }

    function initChecklist() {
        elements.checklistItems.forEach((item) => {
            item.addEventListener("change", updateProgress);
        });

        updateProgress();
    }

    /* =========================================
       07. MOBILE NAVIGATION
    ========================================= */

    function openMenu() {
        elements.body.classList.add("menu-open");

        elements.menuToggle.setAttribute("aria-expanded", "true");

        elements.menuToggle.setAttribute("aria-label", "Close navigation");
    }

    function closeMenu() {
        elements.body.classList.remove("menu-open");

        elements.menuToggle.setAttribute("aria-expanded", "false");

        elements.menuToggle.setAttribute("aria-label", "Open navigation");
    }

    function toggleMenu() {
        const isOpen = elements.body.classList.contains("menu-open");

        if (isOpen) {
            closeMenu();
        } else {
            openMenu();
        }
    }

    function initMobileNavigation() {
        elements.menuToggle.addEventListener("click", toggleMenu);

        elements.sidebarOverlay.addEventListener("click", closeMenu);

        elements.navLinks.forEach((link) => {
            link.addEventListener("click", closeMenu);
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                closeMenu();
            }
        });

        window.addEventListener("resize", () => {
            if (window.innerWidth > CONFIG.menuBreakpoint) {
                closeMenu();
            }
        });
    }

    /* =========================================
       08. ACTIVE NAVIGATION
    ========================================= */

    /* =========================================
   08. ACTIVE NAVIGATION
========================================= */

    function initActiveNavigation() {
        const navLinks = [...elements.navLinks];

        const sections = navLinks
            .map((link) => {
                const href = link.getAttribute("href");

                if (!href || !href.startsWith("#")) {
                    return null;
                }

                const section = document.querySelector(href);

                if (!section) return null;

                return {
                    link,
                    section,
                    id: section.id,
                };
            })
            .filter(Boolean);

        if (!sections.length) return;

        let ticking = false;

        function updateActiveNavigation() {
            const activationPoint = window.innerHeight * 0.32;

            let currentSection = sections[0];

            sections.forEach((item) => {
                const rect = item.section.getBoundingClientRect();

                // Select the last section whose top has crossed
                // the activation point.
                if (rect.top <= activationPoint) {
                    currentSection = item;
                }
            });

            // At the bottom of the page, activate the last section.
            const atPageBottom =
                window.innerHeight + window.scrollY >=
                document.documentElement.scrollHeight - 5;

            if (atPageBottom) {
                currentSection = sections[sections.length - 1];
            }

            navLinks.forEach((link) => {
                const isActive = link === currentSection.link;

                link.classList.toggle("active", isActive);

                if (isActive) {
                    link.setAttribute("aria-current", "location");
                } else {
                    link.removeAttribute("aria-current");
                }
            });

            ticking = false;
        }

        function requestNavigationUpdate() {
            if (ticking) return;

            ticking = true;

            window.requestAnimationFrame(updateActiveNavigation);
        }

        // Update while scrolling.
        window.addEventListener("scroll", requestNavigationUpdate, {
            passive: true,
        });

        // Update after resizing.
        window.addEventListener("resize", requestNavigationUpdate);

        // Update when clicking a navigation link.
        navLinks.forEach((link) => {
            link.addEventListener("click", () => {
                const target = document.querySelector(
                    link.getAttribute("href"),
                );

                if (!target) return;

                navLinks.forEach((item) => {
                    item.classList.toggle("active", item === link);
                });

                requestNavigationUpdate();
            });
        });

        // Initial state.
        updateActiveNavigation();
    }

    /* =========================================
       09. INITIALIZATION
    ========================================= */

    function init() {
        cacheElements();

        if (
            !elements.sidebar ||
            !elements.menuToggle ||
            !elements.practiceCode ||
            !elements.practicePreview
        ) {
            console.error("School 025: Required HTML elements are missing.");

            return;
        }

        initCopyButtons();

        initPlayground();

        initChecklist();

        initMobileNavigation();

        initActiveNavigation();

        console.log("School 025 — Code Snippet Component initialized.");
    }

    return {
        init,
        runPreview,
        updateProgress,
    };
})();

/* =========================================
   START APPLICATION
========================================= */

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", CodeSnippetLesson.init);
} else {
    CodeSnippetLesson.init();
}
