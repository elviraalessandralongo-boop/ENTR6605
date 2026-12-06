// Fika Break sign-up form → Supabase `members` table.
//
// 1. Run supabase-setup.sql in your Supabase project (SQL Editor).
// 2. Paste your Project URL and publishable ("anon") key below.
//    Both are safe to put in a public website: the database only lets the
//    public INSERT new sign-ups, never read them.
const SUPABASE_URL = "https://YOUR-PROJECT.supabase.co";
const SUPABASE_ANON_KEY = "YOUR-PUBLISHABLE-OR-ANON-KEY";

const MAX_INTERESTS = 5;

(function () {
  const form = document.getElementById("signup-form");
  if (!form) return;

  const message = document.getElementById("signup-message");
  const button = form.querySelector('button[type="submit"]');
  const buttonLabel = button ? button.textContent : "";

  const configured =
    !SUPABASE_URL.includes("YOUR-PROJECT") && !SUPABASE_ANON_KEY.startsWith("YOUR-");
  const client =
    configured && window.supabase
      ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
          auth: { persistSession: false },
        })
      : null;

  // Keep interests to MAX_INTERESTS by disabling the rest once the limit is hit.
  const interestBoxes = form.querySelectorAll('input[name="interests"]');
  const interestCount = document.getElementById("interest-count");
  function updateInterests() {
    const chosen = form.querySelectorAll('input[name="interests"]:checked').length;
    interestBoxes.forEach((box) => {
      box.disabled = !box.checked && chosen >= MAX_INTERESTS;
    });
    if (interestCount) interestCount.textContent = chosen + " of " + MAX_INTERESTS;
  }
  interestBoxes.forEach((box) => box.addEventListener("change", updateInterests));
  updateInterests();

  function show(text, kind) {
    if (!message) return alert(text);
    message.textContent = text;
    message.className = "form-message " + kind;
    message.hidden = false;
    message.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function value(name) {
    const field = form.elements[name];
    return field ? String(field.value || "").trim() : "";
  }

  function checked(name) {
    const field = form.elements[name];
    return Boolean(field && field.checked);
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (message) message.hidden = true;

    // Spam trap: a hidden field people never see. Bots fill it in.
    if (value("website")) {
      form.reset();
      show("Thanks! You're on the list.", "success");
      return;
    }

    // Let the browser check required fields and the email format first.
    if (!form.reportValidity()) return;

    const member = {
      first_name: value("first_name"),
      last_name: value("last_name"),
      email: value("email").toLowerCase(),
      company: value("company") || null,
      role: value("role") || null,
      interests: Array.from(form.querySelectorAll('input[name="interests"]:checked')).map(
        (box) => box.value,
      ),
      can_do_wednesday: checked("can_do_wednesday"),
      wants_to_captain: checked("wants_to_captain"),
    };

    if (!client) {
      show(
        "Sign-ups aren't switched on yet. Please check back soon.",
        "error",
      );
      console.warn("Fika Break: add your Supabase URL and key at the top of script.js.");
      return;
    }

    if (button) {
      button.disabled = true;
      button.textContent = "Saving…";
    }

    try {
      // No .select() here: the public isn't allowed to read rows back.
      const { error } = await client.from("members").insert(member);

      if (!error) {
        form.reset();
        updateInterests();
        show(
          "Thanks, " + member.first_name + "! You're signed up. We'll email you before the first Fika.",
          "success",
        );
      } else if (error.code === "23505") {
        show(
          "Good news: " + member.email + " is already signed up. We'll be in touch soon.",
          "info",
        );
      } else {
        console.error("Fika Break sign-up failed:", error);
        show("Sorry, something went wrong saving your sign-up. Please try again.", "error");
      }
    } catch (err) {
      console.error("Fika Break sign-up failed:", err);
      show("We couldn't reach the server. Check your connection and try again.", "error");
    } finally {
      if (button) {
        button.disabled = false;
        button.textContent = buttonLabel;
      }
    }
  });
})();
