import { X_QUOTES, X_PSYCH, X_ETHIC_SCENARIOS, X_AID_CHECKLIST } from '../expansions/contentExtra';
import { X_CYBER, X_LEGAL_MYTHS } from '../expansions/expansion';
import { X2_CYBER, X2_MYTHS, X2_PSYCH } from '../expansions/expansion2';
import { EXTRA_USEFUL_LINKS, EXTRA_VERIFIED_LINKS } from '../expansions/linksExtra';
import { X_PSYCH as X_PSYCH2 } from '../expansions/expansion';
// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · KNOWLEDGE BASE — cyber, law, psychology, ethics, directories, quotes
// ═════════════════════════════════════════════════════════════════════════════
// Defensive, educational content only. Everything here protects the user.
//
// WHERE THIS APPEARS & HOW TO GROW EACH LIST (append inside the array):
//
// CYBER (Cyber Hub → Techniques + the deterministic Daily challenge)
//   { t: 'Attack name', c: C[1], d: 'What the attacker does.', fix: 'The defence.' },
//   • `c` must be one of the C[] categories (or add a new category to C —
//     the filter chips rebuild automatically).
//   • Daily challenge picks CYBER[hash(today) % length]; `fix` becomes the
//     correct answer, 3 other fixes become distractors. Keep fixes distinct.
//
// PECA (Cyber Hub → PECA law tab)
//   { s: '§25', title: 'Short name', summary: 'Plain-language meaning.', penalty: '…' },
//
// PSYCH (Psychology Lab)  — c: 'Bias' | 'Effect' | 'Persuasion' | 'Experiment'
//   { t: 'Name', c: 'Bias', d: 'One vivid sentence.' },
//   (new categories need a chip colour in PsychLab's Chip tone map)
//
// VIRTUES / VICES (Ethics → Virtues & vices)      { t: 'Name (Urdu)', d: '…' }
// LEGAL_MYTHS (Ethics → Legal myths)              { myth: '…', fact: '…' }
// ETHIC_SCENARIOS (Ethics → Scenarios, +8 XP each)
//   { sit: 'Situation', opts: ['A','B','C'], best: 1, why: 'Reasoning.' },
//   • `best` is the zero-based index of the strongest option.
//
// USEFUL_LINKS / VERIFIED_LINKS (link directories — marked needs-network)
//   { t: 'Site name', url: 'https://…', c: 'Study', d: 'Optional note' },
//   • New `c` values create new filter chips automatically.
//
// UNIVERSITIES + AID_CHECKLIST (Future Path)
//   { name: 'ITU', city: 'Lahore', test: 'Entry test', fee: '≈ Rs …/sem', note: '…' }
//   AID_CHECKLIST: plain strings; progress persists by index — APPEND, don't reorder.
//
// QUOTES (Share Card picker)                     { q: 'Text', by: 'Source' }
//
// All header counts ("70 techniques", "40 biases"…) read .length live.
// ═════════════════════════════════════════════════════════════════════════════

export interface CyberTechnique { t: string; c: string; d: string; fix: string }
const C = ['Passwords', 'Phishing', 'Network', 'Web', 'Privacy', 'Mobile', 'Malware', 'Social eng.', 'Forensics', 'Defence'];
export const CYBER: CyberTechnique[] = [
  { t: 'Credential stuffing', c: C[0], d: 'Reused passwords from old breaches are tried on your other accounts.', fix: 'Unique password per site + a password manager' },
  { t: 'Brute-force guessing', c: C[0], d: 'Automated tools try millions of short passwords.', fix: 'Length beats complexity: 14+ characters' },
  { t: 'Password spraying', c: C[0], d: 'One common password tried across many accounts to dodge lockouts.', fix: 'Ban seasonal passwords like Winter2026' },
  { t: 'Keylogging', c: C[0], d: 'Software or hardware records every keystroke.', fix: 'Keep devices clean; use on-screen keyboards on shared PCs' },
  { t: 'Security-question mining', c: C[0], d: 'Answers harvested from your social media profiles.', fix: 'Treat answers like passwords: random and stored' },
  { t: 'SIM swap', c: C[0], d: 'Attacker convinces carrier to move your number to their SIM.', fix: 'Prefer app-based 2FA over SMS codes' },
  { t: 'MFA fatigue', c: C[0], d: 'Endless push prompts until you tap Approve to make it stop.', fix: 'Never approve a prompt you did not trigger' },
  { t: 'Spear phishing', c: C[1], d: 'A personalised email referencing your school or work.', fix: 'Verify through a second channel before acting' },
  { t: 'Clone phishing', c: C[1], d: 'A real email you received is resent with swapped links.', fix: 'Open sites by typing the address yourself' },
  { t: 'Smishing', c: C[1], d: 'SMS pretending to be your bank or courier with a link.', fix: 'Banks never ask for OTPs — never share them' },
  { t: 'Vishing', c: C[1], d: 'Phone call claiming your account is blocked.', fix: 'Hang up; call the official number yourself' },
  { t: 'QR phishing', c: C[1], d: 'Sticker QR codes over real ones lead to fake logins.', fix: 'Preview the URL before opening a QR link' },
  { t: 'Typosquatting', c: C[1], d: 'g00gle.com looks close enough at a glance.', fix: 'Bookmark important sites; check the exact domain' },
  { t: 'OAuth consent phishing', c: C[1], d: 'A fake app asks permission to read your real mailbox.', fix: 'Review app permissions; deny unknown apps' },
  { t: 'Evil twin Wi-Fi', c: C[2], d: 'Fake hotspot named like the café’s real network.', fix: 'Avoid sensitive logins on open Wi-Fi; use mobile data' },
  { t: 'ARP spoofing', c: C[2], d: 'Attacker maps their MAC to the gateway’s IP on a LAN.', fix: 'HTTPS everywhere; trust no plain HTTP on shared LANs' },
  { t: 'DNS poisoning', c: C[2], d: 'Corrupted DNS answers redirect you to fake servers.', fix: 'Use trusted resolvers; check TLS certificates' },
  { t: 'Packet sniffing', c: C[2], d: 'Unencrypted traffic captured on shared networks.', fix: 'TLS/VPN for anything sensitive' },
  { t: 'Rogue DHCP', c: C[2], d: 'Fake DHCP server assigns itself as your gateway.', fix: 'Managed switches with DHCP snooping' },
  { t: 'Port scanning exposure', c: C[2], d: 'Open services advertise your attack surface.', fix: 'Close unused ports; firewall by default' },
  { t: 'WPS/WEP weaknesses', c: C[2], d: 'Legacy Wi-Fi protections fall in minutes.', fix: 'WPA2/WPA3 with a long passphrase' },
  { t: 'Cross-site scripting (XSS)', c: C[3], d: 'Injected scripts run inside a trusted page.', fix: 'Sites must escape output; you: keep browser updated' },
  { t: 'SQL injection', c: C[3], d: 'Input treated as database commands.', fix: 'Parameterised queries (see the SQL playground!)' },
  { t: 'CSRF', c: C[3], d: 'A site rides your logged-in session to act as you.', fix: 'Log out of sensitive sites; anti-CSRF tokens server-side' },
  { t: 'Clickjacking', c: C[3], d: 'Invisible layers trick your clicks.', fix: 'Frame-busting headers; be wary of odd overlays' },
  { t: 'Open redirects', c: C[3], d: 'Trusted domain forwards you to an attacker’s page.', fix: 'Check the final URL after any redirect' },
  { t: 'Session hijacking', c: C[3], d: 'Stolen cookies impersonate your login.', fix: 'HTTPS-only cookies; log out on shared devices' },
  { t: 'Drive-by download', c: C[3], d: 'Exploit kits attack outdated browsers on page load.', fix: 'Auto-update browser and OS' },
  { t: 'EXIF leakage', c: C[4], d: 'Photos embed GPS coordinates and device details.', fix: 'Strip metadata before posting (try Image Inspector)' },
  { t: 'Data broker aggregation', c: C[4], d: 'Small public facts combine into a full profile.', fix: 'Share less; audit old accounts' },
  { t: 'Shoulder surfing', c: C[4], d: 'Someone simply reads your screen or PIN.', fix: 'Privacy screens; shield keypads' },
  { t: 'Clipboard snooping', c: C[4], d: 'Apps read copied passwords and OTPs.', fix: 'Clear clipboard; use autofill instead of copy' },
  { t: 'Browser fingerprinting', c: C[4], d: 'Fonts and settings uniquely identify you without cookies.', fix: 'Anti-fingerprinting browser modes' },
  { t: 'Oversharing geotags', c: C[4], d: 'Live location posts announce an empty home.', fix: 'Post after you leave, not while there' },
  { t: 'Cloud backup exposure', c: C[4], d: 'Auto-backups sync private files you forgot about.', fix: 'Review what syncs; encrypt sensitive archives' },
  { t: 'Juice jacking', c: C[5], d: 'Public USB ports can carry data, not just power.', fix: 'Charge-only cables or your own power bank' },
  { t: 'Sideloading trojans', c: C[5], d: '“Modded” APKs carry hidden payloads.', fix: 'Install only from official stores' },
  { t: 'Permission creep', c: C[5], d: 'A torch app asking for contacts and SMS.', fix: 'Audit app permissions monthly' },
  { t: 'Stalkerware', c: C[5], d: 'Spy apps installed with brief physical access.', fix: 'Strong screen lock; check device admin apps' },
  { t: 'Bluetooth probing', c: C[5], d: 'Discoverable devices leak names and presence.', fix: 'Bluetooth off when unused; non-discoverable' },
  { t: 'Fake cell towers', c: C[5], d: 'IMSI catchers force phones onto weaker protocols.', fix: 'Prefer LTE/5G; disable 2G where possible' },
  { t: 'Outdated WebView', c: C[5], d: 'Old embedded browsers miss security patches.', fix: 'Update Android System WebView' },
  { t: 'Ransomware', c: C[6], d: 'Files encrypted, payment demanded.', fix: 'Offline backups (NOVA’s export is a start)' },
  { t: 'Spyware bundles', c: C[6], d: 'Free “cracks” bundle surveillance software.', fix: 'Avoid pirated software entirely' },
  { t: 'Macro malware', c: C[6], d: 'Documents ask you to “enable content”.', fix: 'Never enable macros in unexpected files' },
  { t: 'Fileless malware', c: C[6], d: 'Lives in memory and legitimate tools.', fix: 'Behaviour-based protection; least privilege' },
  { t: 'USB drop attack', c: C[6], d: 'Infected drives left where curious people find them.', fix: 'Never plug in found drives' },
  { t: 'Cryptojacking', c: C[6], d: 'Your CPU secretly mines for someone else.', fix: 'Watch for fans + slowdown; script blockers' },
  { t: 'Rootkits', c: C[6], d: 'Malware hides beneath the OS itself.', fix: 'Verified boot; reinstall from clean media if suspected' },
  { t: 'Pretexting', c: C[7], d: 'A convincing story: “IT support, we need your code”.', fix: 'Verification scripts: who, why, call back' },
  { t: 'Baiting', c: C[7], d: 'Free gift cards in exchange for a login.', fix: 'If it’s too good, it’s a hook' },
  { t: 'Quid pro quo', c: C[7], d: 'Fake tech help offered in exchange for access.', fix: 'Support never needs your password' },
  { t: 'Tailgating', c: C[7], d: 'Following you through a secure door.', fix: 'Politely require everyone to badge in' },
  { t: 'Authority impersonation', c: C[7], d: 'Fake police or principal demanding urgency.', fix: 'Urgency is the tell — slow down and verify' },
  { t: 'Romance scams', c: C[7], d: 'Affection built online, then money requests.', fix: 'Never send money to online-only contacts' },
  { t: 'Deepfake voice calls', c: C[7], d: 'Cloned voices of family asking for transfers.', fix: 'Agree on a family code word offline' },
  { t: 'Chain-of-custody breaks', c: C[8], d: 'Evidence altered because handling wasn’t logged.', fix: 'Hash evidence immediately (SHA-256 tool)' },
  { t: 'Metadata timelines', c: C[8], d: 'Timestamps reconstruct events better than memory.', fix: 'Preserve originals; work on copies' },
  { t: 'Log tampering', c: C[8], d: 'Attackers edit logs to erase their tracks.', fix: 'Forward logs to separate storage' },
  { t: 'Deleted-file recovery', c: C[8], d: '“Deleted” data often remains until overwritten.', fix: 'Secure erase before selling devices' },
  { t: 'Memory dumps', c: C[8], d: 'RAM holds keys and passwords in plaintext.', fix: 'Lock screens; encrypt; power off when seized-risk' },
  { t: 'Hash collisions awareness', c: C[8], d: 'MD5 is broken; SHA-256 remains sound.', fix: 'Use SHA-256+ for integrity checks' },
  { t: 'Timeline correlation', c: C[8], d: 'Combining device logs reveals the full story.', fix: 'Keep device clocks accurate (NTP)' },
  { t: 'Zero trust mindset', c: C[9], d: 'Never trust, always verify — even inside the network.', fix: 'Authenticate every request' },
  { t: 'Least privilege', c: C[9], d: 'Every extra permission is extra risk.', fix: 'Daily-drive a non-admin account' },
  { t: 'Defence in depth', c: C[9], d: 'Layers: even if one fails, others hold.', fix: 'Updates + 2FA + backups + firewall' },
  { t: '3-2-1 backups', c: C[9], d: '3 copies, 2 media, 1 offsite.', fix: 'NOVA export + a second device + cloud-free USB' },
  { t: 'Patch management', c: C[9], d: 'Most breaches exploit known, fixed bugs.', fix: 'Update within days, not months' },
  { t: 'Threat modelling', c: C[9], d: 'Ask: what do I have, who wants it, how?', fix: 'Write your personal threat model once a year' },
  { t: 'Incident response plan', c: C[9], d: 'Decide steps before panic: isolate, assess, recover.', fix: 'Keep a one-page personal IR checklist' },
  { t: 'Public search-index exposure', c: C[4], d: 'Search operators can reveal pages a site owner accidentally left public; an unlisted URL is not a secret.', fix: 'Never publish sensitive files; use real access controls, not robots.txt' },
  { t: 'Missing Secure cookie flag', c: C[3], d: 'A session cookie sent over plain HTTP can be exposed on an unsafe network.', fix: 'Serve the site over HTTPS and set the Secure attribute' },
  { t: 'Missing HttpOnly cookie flag', c: C[3], d: 'If a session cookie is readable by page scripts, an injected script may be able to steal it.', fix: 'Set HttpOnly for session cookies and prevent script injection' },
  { t: 'Overly broad cookie scope', c: C[3], d: 'A cookie shared with every subdomain has more places where it can be exposed.', fix: 'Limit cookie Domain and Path to the smallest scope needed' },
  { t: 'Unsafe metadata sharing', c: C[4], d: 'A public photo may reveal a location, device, author, or timestamp that was not visible in the image.', fix: 'Inspect a copy and strip private metadata before posting' },
  { t: 'Uncoordinated vulnerability disclosure', c: C[9], d: 'Publishing a vulnerability before the owner can respond may put users at risk.', fix: 'Report privately, follow program scope, and share minimum evidence' },
  { t: 'Shadow IT', c: C[9], d: 'Using unapproved apps or cloud drives for sensitive work outside security oversight.', fix: 'Keep school and personal backups in approved, encrypted tools' },
  { t: 'Watering-hole attack', c: C[3], d: 'Attackers compromise a legitimate community site frequented by their target group.', fix: 'Keep browsers patched and avoid running unverified downloads from any site' },
  { t: 'Man-in-the-middle (MitM)', c: C[2], d: 'An attacker intercepts and alters messages between two parties who think they talk directly.', fix: 'Verify HTTPS padlock, reject invalid certificate warnings, and use VPN on untrusted networks' },
  { t: 'DNS over HTTPS (DoH)', c: C[4], d: 'Unencrypted DNS queries reveal every domain name you look up to network observers.', fix: 'Enable Encrypted DNS (DoH/DoT) in browser or device settings' },
  { t: 'Adware & PUAs', c: C[6], d: 'Bundled installers add unwanted toolbars or ad-injecting software.', fix: 'Download installers from official vendor sites and read every setup step' },
  { t: 'Weak Wi-Fi router defaults', c: C[2], d: 'Leaving default admin passwords lets anyone on the network reconfigure DNS or firewall rules.', fix: 'Change router admin password, disable remote management, and update firmware' },
  { t: 'Session fixation', c: C[3], d: 'Tricking a user into logging in with an attacker-known session identifier.', fix: 'Sites should regenerate session IDs on login; avoid clicking pre-filled login links' },
  { t: 'Dictionary attack', c: C[0], d: 'Automated guessing using leaked passwords and common dictionary words.', fix: 'Use long multi-word passphrases and lockouts/rate-limiting' },
  { t: 'SIM PIN omission', c: C[5], d: 'A stolen phone’s SIM can be moved to another device to receive SMS OTPs.', fix: 'Set a SIM lock PIN and move important accounts to authenticator apps' },
  { t: 'Unverified QR payments', c: C[1], d: 'Swapped merchant QR stickers redirect payments to an attacker’s account.', fix: 'Confirm the recipient name and amount on screen before authorising payment' },
  { t: 'Excessive app telemetry', c: C[4], d: 'Free utilities log usage patterns, installed apps, or contacts for ad networks.', fix: 'Prefer privacy-respecting open-source tools and revoke unneeded permissions' },
  { t: 'Privilege escalation', c: C[9], d: 'A flaw lets a low-privilege account gain administrator control.', fix: 'Apply OS patches promptly and separate daily user accounts from admin accounts' },
  { t: 'Insecure Wi-Fi auto-join', c: C[5], d: 'Phones automatically reconnect to remembered open network names anywhere.', fix: 'Disable auto-join for public hotspots and forget temporary networks' },
  { t: 'Supply-chain compromise', c: C[6], d: 'A trusted library or software update channel is tampered with upstream.', fix: 'Verify checksums/signatures and pin verified package versions' },
  { t: 'Spear-phishing attachment', c: C[1], d: 'A realistic PDF or archive named after an exam or timetable hides an executable.', fix: 'Check full file extensions (e.g. .pdf.exe) and scan unexpected files' },
  { t: 'Lack of hardware 2FA', c: C[0], d: 'Email and banking accounts protected by password alone fall to single-factor leaks.', fix: 'Enable TOTP authenticator or security keys on primary email first' },
];

export const PECA: { s: string; title: string; summary: string; penalty: string }[] = [
  { s: '§3–4', title: 'Unauthorised access & copying', summary: 'Accessing someone’s device or data without permission is an offence, even “just looking”.', penalty: 'Up to 3 months–2 years + fines depending on section' },
  { s: '§10', title: 'Cyber terrorism', summary: 'Access with intent to cause fear, damage critical infrastructure, or advance sectarian hatred.', penalty: 'Up to 14 years + fine up to Rs 50 million' },
  { s: '§13', title: 'Electronic forgery', summary: 'Altering electronic documents to mislead.', penalty: 'Up to 3 years + fine' },
  { s: '§16', title: 'Cyber stalking & harassment', summary: 'Following, contacting, or monitoring someone online against their will; publishing private photos.', penalty: 'Up to 3 years + Rs 1 million' },
  { s: '§20', title: 'Offences against dignity', summary: 'Publishing false information harming a person’s reputation.', penalty: 'Up to 3 years + fine' },
  { s: '§21', title: 'Child protection', summary: 'Creating, sharing, or possessing exploitative material of minors.', penalty: 'Up to 7 years + heavy fines' },
];

export interface PsychItem { t: string; c: string; d: string }
export const PSYCH: PsychItem[] = [
  { t: 'Confirmation bias', c: 'Bias', d: 'We seek evidence that agrees with us and wave away the rest.' },
  { t: 'Anchoring', c: 'Bias', d: 'The first number you hear drags every later estimate toward it.' },
  { t: 'Availability heuristic', c: 'Bias', d: 'Dramatic, recent events feel more probable than quiet common ones.' },
  { t: 'Dunning–Kruger effect', c: 'Bias', d: 'Beginners overestimate skill; experts assume tasks are easy for all.' },
  { t: 'Sunk cost fallacy', c: 'Bias', d: 'Continuing because of past investment, not future value.' },
  { t: 'Loss aversion', c: 'Bias', d: 'Losses hurt roughly twice as much as equal gains please.' },
  { t: 'Framing effect', c: 'Bias', d: '“90% survival” and “10% mortality” feel different, identical facts.' },
  { t: 'Hindsight bias', c: 'Bias', d: 'After it happens, everything feels like it was predictable.' },
  { t: 'Fundamental attribution error', c: 'Bias', d: 'Their mistakes = character; ours = circumstances.' },
  { t: 'Optimism bias', c: 'Bias', d: '“It won’t happen to me” — until it does.' },
  { t: 'Negativity bias', c: 'Bias', d: 'One insult outweighs ten compliments in memory.' },
  { t: 'Status quo bias', c: 'Bias', d: 'Defaults feel safe; change feels risky even when better.' },
  { t: 'Survivorship bias', c: 'Bias', d: 'We study winners and forget the silent graveyard of failures.' },
  { t: 'Halo effect', c: 'Effect', d: 'One good trait (looks, confidence) colours our whole judgement.' },
  { t: 'Spotlight effect', c: 'Effect', d: 'You think everyone noticed your mistake. They didn’t.' },
  { t: 'Placebo effect', c: 'Effect', d: 'Belief in a treatment produces real measurable change.' },
  { t: 'Pygmalion effect', c: 'Effect', d: 'Higher expectations genuinely raise performance.' },
  { t: 'Mere exposure effect', c: 'Effect', d: 'Familiar things are liked more, simply for being familiar.' },
  { t: 'Zeigarnik effect', c: 'Effect', d: 'Unfinished tasks nag the mind — start, and your brain wants closure.' },
  { t: 'Spacing effect', c: 'Effect', d: 'Spread revision beats cramming by a wide margin (your SRS!).' },
  { t: 'Testing effect', c: 'Effect', d: 'Retrieval practice strengthens memory more than re-reading.' },
  { t: 'Serial position effect', c: 'Effect', d: 'First and last items are remembered; the middle fades.' },
  { t: 'Stroop effect', c: 'Effect', d: 'Reading “BLUE” in red ink slows you — automaticity conflicts.' },
  { t: 'Bystander effect', c: 'Effect', d: 'More witnesses, less help — responsibility diffuses.' },
  { t: 'Reciprocity', c: 'Persuasion', d: 'A small favour creates a strong pull to return it.' },
  { t: 'Commitment & consistency', c: 'Persuasion', d: 'Once we say yes publicly, we defend it.' },
  { t: 'Social proof', c: 'Persuasion', d: '“Everyone’s doing it” short-circuits evaluation.' },
  { t: 'Authority', c: 'Persuasion', d: 'Titles and uniforms borrow trust they may not deserve.' },
  { t: 'Liking', c: 'Persuasion', d: 'We say yes to people we like — similarity and praise build it.' },
  { t: 'Scarcity', c: 'Persuasion', d: '“Only 2 left” inflates perceived value.' },
  { t: 'Foot-in-the-door', c: 'Persuasion', d: 'Small yes today, big yes tomorrow.' },
  { t: 'Door-in-the-face', c: 'Persuasion', d: 'Huge ask refused, modest ask accepted as “compromise”.' },
  { t: 'Milgram obedience (1963)', c: 'Experiment', d: '65% delivered what they believed were dangerous shocks when instructed.' },
  { t: 'Stanford prison (1971)', c: 'Experiment', d: 'Roles and power distorted behaviour within days (ethically flawed, historically pivotal).' },
  { t: 'Asch conformity (1951)', c: 'Experiment', d: 'People denied obvious line lengths to match a wrong group.' },
  { t: 'Marshmallow test (1972)', c: 'Experiment', d: 'Delayed gratification correlated with later outcomes — later work stresses context.' },
  { t: 'Bobo doll (1961)', c: 'Experiment', d: 'Children imitated observed aggression — modelling matters.' },
  { t: 'Little Albert (1920)', c: 'Experiment', d: 'Fear was classically conditioned — ethically infamous.' },
  { t: 'Harlow’s monkeys (1958)', c: 'Experiment', d: 'Comfort beat food: attachment needs warmth, not just calories.' },
  { t: 'Loftus memory studies (1974)', c: 'Experiment', d: 'Question wording (“smashed” vs “hit”) rewrote eyewitness memory.' },
  { t: 'Spacing vs massed practice', c: 'Effect', d: 'Distributing study across days improves long-term recall far more than cramming.' },
  { t: 'Illusion of competence', c: 'Bias', d: 'Re-reading fluent notes feels like mastery until a blank exam page tests recall.' },
  { t: 'Planning fallacy', c: 'Bias', d: 'We consistently underestimate how long a complex task will take, even with past experience.' },
  { t: 'Fundamental frequency of regret (action vs inaction)', c: 'Effect', d: 'Short-term regrets often come from actions, while long-term regrets more often come from missed chances.' },
  { t: 'Baader–Meinhof phenomenon', c: 'Effect', d: 'Once you learn a new concept or word, you suddenly notice it everywhere.' },
  { t: 'Contrast effect', c: 'Effect', d: 'Something seems much larger, fairer, or harder right after comparing it to an extreme alternative.' },
  { t: 'Gambler’s fallacy', c: 'Bias', d: 'Believing a coin flip is “due” for heads after five tails in a row, despite independent odds.' },
  { t: 'IKEA effect', c: 'Effect', d: 'People value things more highly when they helped build or assemble them themselves.' },
  { t: 'Decoy effect', c: 'Persuasion', d: 'Adding a less attractive third option steers buyers toward a pricier middle or top choice.' },
  { t: 'Pavlovian conditioning (1897)', c: 'Experiment', d: 'Repeated pairing linked a neutral bell sound with an automatic salivation response.' },
];

export const VIRTUES = [
  { t: 'Honesty (Sidq)', d: 'Truth in word and deed, even when costly.' },
  { t: 'Patience (Sabr)', d: 'Steadiness under delay and difficulty.' },
  { t: 'Gratitude (Shukr)', d: 'Noticing and returning good.' },
  { t: 'Justice (Adl)', d: 'Giving everyone their due, friend or stranger.' },
  { t: 'Humility (Tawazu)', d: 'Accurate self-view; teachable spirit.' },
  { t: 'Courage (Shujaat)', d: 'Right action despite fear.' },
  { t: 'Generosity (Sakha)', d: 'Giving without keeping score.' },
  { t: 'Discipline (Nazm)', d: 'Choosing the important over the urgent.' },
  { t: 'Compassion (Reham)', d: 'Feeling with others and acting on it.' },
  { t: 'Trustworthiness (Amanat)', d: 'Being safe with what is entrusted to you.' },
  { t: 'Sincerity (Ikhlas)', d: 'Doing good for the right reason rather than applause.' },
  { t: 'Moderation (I‘tidal)', d: 'Keeping balance in effort, speech, spending, and rest.' },
  { t: 'Perseverance (Istiqamat)', d: 'Staying steady on the right path when progress feels slow.' },
];
export const VICES = [
  { t: 'Arrogance (Takabbur)', d: 'Ranking yourself above correction.' },
  { t: 'Envy (Hasad)', d: 'Wanting another’s loss rather than your gain.' },
  { t: 'Greed (Lalach)', d: 'More, never enough.' },
  { t: 'Deceit (Fareb)', d: 'Manufacturing false impressions.' },
  { t: 'Procrastination (Taal-matol)', d: 'Trading tomorrow’s peace for today’s ease.' },
  { t: 'Backbiting (Gheebat)', d: 'Spending someone’s reputation behind their back.' },
  { t: 'Anger without rule', d: 'Reaction driving, not reason.' },
  { t: 'Ingratitude', d: 'Blindness to received good.' },
  { t: 'Hypocrisy (Nifaq)', d: 'Two faces for two audiences.' },
  { t: 'Wastefulness (Israf)', d: 'Spending time, wealth, health without purpose.' },
  { t: 'Stubbornness (Hath-dharmi)', d: 'Refusing to admit an error even after clear evidence.' },
  { t: 'Careless gossip (Chughli)', d: 'Carrying words between people in a way that sparks conflict.' },
  { t: 'Cynicism (Bad-gumani)', d: 'Dismissing sincere effort without fair enquiry.' },
];
export const LEGAL_MYTHS = [
  { myth: 'Deleting a message erases the offence.', fact: 'Screenshots, logs, and server copies survive deletion; digital evidence persists.' },
  { myth: 'Minors can’t face cybercrime charges.', fact: 'Juvenile justice systems still process minors, with age-appropriate procedures.' },
  { myth: 'If the profile is fake, no law applies.', fact: 'Impersonation itself is an offence under PECA §20-adjacent provisions.' },
  { myth: 'Sharing ≠ creating, so sharing is fine.', fact: 'Distributing harmful content is separately punishable.' },
  { myth: 'Consent once means consent forever.', fact: 'Consent is specific and revocable; reposting private images without consent is criminal.' },
  { myth: 'Public Wi-Fi hacking is untraceable.', fact: 'ISP logs, MAC addresses, and CCTV routinely identify offenders.' },
  { myth: 'A screenshot can’t be evidence.', fact: 'Courts accept digital evidence with proper collection and hashing.' },
  { myth: 'Only big cases get investigated.', fact: 'FIA Cybercrime Wing accepts individual complaints online and in person.' },
  { myth: 'Using an open Wi-Fi router without permission is fine if it has no password.', fact: 'Accessing a private network or device without authorisation can still violate computer-misuse laws.' },
  { myth: 'A disclaimer like “for educational purposes only” makes unauthorised testing legal.', fact: 'Only explicit written permission from the system owner authorises security testing.' },
  { myth: 'Harassing someone under a meme page is protected humour.', fact: 'Targeted defamation, threats, or non-consensual imagery can still carry legal liability.' },
  { myth: 'If a leaked database is already public, downloading and browsing private records is harmless.', fact: 'Possessing or misusing stolen personal data can still breach privacy and cyber laws.' },
  { myth: 'Software licences only apply to large companies, not students.', fact: 'Copyright and licence terms bind individuals too; use open-source or student-licensed tools legally.' },
  { myth: 'Posting someone’s phone number or home address online is not a big deal if they annoyed you.', fact: 'Doxxing exposes people to harassment and physical risk and can violate privacy/stalking laws.' },
];
export const ETHIC_SCENARIOS = [
  { sit: 'You find the answer key to tomorrow’s quiz on a shared drive.', opts: ['Use it quietly', 'Report it and don’t open it', 'Share it with close friends only'], best: 1, why: 'Integrity protects you first; a leaked key also gets exams cancelled, hurting everyone.' },
  { sit: 'A friend asks you to mark them present while they skip class.', opts: ['Do it — friendship first', 'Refuse kindly and offer notes instead', 'Do it once, then never again'], best: 1, why: 'Proxy attendance is fraud; helping with notes is real friendship without deceit.' },
  { sit: 'You see a classmate’s private photo being forwarded in a group.', opts: ['Forward to warn others', 'Leave the group silently', 'Don’t forward; report to a teacher and support the classmate'], best: 2, why: 'Forwarding spreads harm and can be criminal under PECA; reporting breaks the chain.' },
  { sit: 'A shopkeeper gives you Rs 500 extra change.', opts: ['Keep it — his mistake', 'Return it', 'Donate it yourself'], best: 1, why: 'Amanat: the money isn’t yours regardless of whose error created it.' },
  { sit: 'Your project partner did nothing but will get equal marks.', opts: ['Sabotage the submission', 'Raise it honestly with the teacher early', 'Say nothing and resent it'], best: 1, why: 'Early honest escalation is fair to everyone, including yourself.' },
  { sit: 'You can pirate expensive software everyone uses.', opts: ['Pirate — everyone does', 'Use the free/open-source alternative', 'Pirate but delete after a week'], best: 1, why: 'Open-source tools are legal, safer (no trojans), and often better for students.' },
  { sit: 'You discover an unlocked teacher portal on a lab computer.', opts: ['Check your upcoming exam score quickly', 'Log out immediately and inform the lab instructor', 'Leave it open for the next student'], best: 1, why: 'Logging out and notifying staff prevents unauthorised access and protects student records.' },
  { sit: 'You used an AI summary to understand a topic for an essay.', opts: ['Paste it straight into your assignment', 'Write the essay in your own words, verify facts, and follow your teacher’s citation rules', 'Change every third word and submit'], best: 1, why: 'Learning and honesty require verifying sources and producing your own work within class rules.' },
  { sit: 'A cousin sends an unverified alarming health rumour in a family group.', opts: ['Forward it “just in case”', 'Check a trusted medical source first and gently share accurate information', 'Mock them publicly in the group'], best: 1, why: 'Verifying before sharing prevents panic while respectful correction preserves dignity.' },
];

export interface LinkItem { t: string; url: string; c: string; d?: string }
export const USEFUL_LINKS: LinkItem[] = [
  { t: 'FBISE official', url: 'https://www.fbise.edu.pk', c: 'Study', d: 'Dates, syllabi, results' },
  { t: 'FBISE model papers', url: 'https://www.fbise.edu.pk/model-papers', c: 'Study' },
  { t: 'National Book Foundation', url: 'https://nbf.org.pk', c: 'Study', d: 'Official textbooks' },
  { t: 'Khan Academy', url: 'https://www.khanacademy.org', c: 'Study', d: 'Math & science video lessons' },
  { t: 'PhET simulations', url: 'https://phet.colorado.edu', c: 'Study', d: 'Interactive physics/math sims' },
  { t: 'Paul’s Online Math Notes', url: 'https://tutorial.math.lamar.edu', c: 'Study', d: 'Calculus notes & practice' },
  { t: 'Project Gutenberg', url: 'https://www.gutenberg.org', c: 'Study', d: 'Free classic literature' },
  { t: 'OpenStax', url: 'https://openstax.org', c: 'Study', d: 'Free peer-reviewed textbooks' },
  { t: 'Wolfram Alpha', url: 'https://www.wolframalpha.com', c: 'Study' },
  { t: 'Desmos graphing', url: 'https://www.desmos.com/calculator', c: 'Study' },
  { t: 'HEC Pakistan', url: 'https://www.hec.gov.pk', c: 'Universities', d: 'Attestation, scholarships' },
  { t: 'NUST admissions', url: 'https://nust.edu.pk/admissions', c: 'Universities' },
  { t: 'FAST NU', url: 'https://nu.edu.pk', c: 'Universities' },
  { t: 'GCU Lahore', url: 'https://gcu.edu.pk', c: 'Universities' },
  { t: 'COMSATS', url: 'https://www.comsats.edu.pk', c: 'Universities' },
  { t: 'PIEAS', url: 'https://www.pieas.edu.pk', c: 'Universities' },
  { t: 'NED Karachi', url: 'https://www.neduet.edu.pk', c: 'Universities' },
  { t: 'Punjab University', url: 'https://pu.edu.pk', c: 'Universities' },
  { t: 'NIH health info', url: 'https://www.nih.org.pk', c: 'Health' },
  { t: 'WHO fact sheets', url: 'https://www.who.int/news-room/fact-sheets', c: 'Health' },
  { t: 'Sleep Foundation', url: 'https://www.sleepfoundation.org', c: 'Health' },
  { t: 'Sehat Kahani', url: 'https://sehatkahani.com', c: 'Health', d: 'Telemedicine (online)' },
  { t: 'MDN Web Docs', url: 'https://developer.mozilla.org', c: 'Tech', d: 'The web reference' },
  { t: 'Python docs', url: 'https://docs.python.org/3/', c: 'Tech' },
  { t: 'cppreference', url: 'https://en.cppreference.com', c: 'Tech', d: 'C++ standard library' },
  { t: 'freeCodeCamp', url: 'https://www.freecodecamp.org', c: 'Tech' },
  { t: 'CS50 (Harvard)', url: 'https://cs50.harvard.edu/x/', c: 'Tech' },
  { t: 'SQLBolt', url: 'https://sqlbolt.com', c: 'Tech', d: 'Interactive SQL lessons' },
  { t: 'Termux (F-Droid)', url: 'https://f-droid.org/packages/com.termux/', c: 'Tech', d: 'Linux on Android for Arroxy' },
  { t: 'yt-dlp project', url: 'https://github.com/yt-dlp/yt-dlp', c: 'Tech' },
  { t: 'VirusTotal', url: 'https://www.virustotal.com', c: 'Tech', d: 'Check suspicious files/URLs' },
  { t: 'Have I Been Pwned', url: 'https://haveibeenpwned.com', c: 'Tech', d: 'Breach check' },
  { t: 'Quran.com', url: 'https://quran.com', c: 'Faith', d: 'Text, translations, recitation' },
  { t: 'Sunnah.com', url: 'https://sunnah.com', c: 'Faith', d: 'Hadith collections' },
  { t: 'IslamicFinder', url: 'https://www.islamicfinder.org', c: 'Faith', d: 'Mosque-verified prayer times' },
  { t: 'Alim.org', url: 'https://www.alim.org', c: 'Faith' },
  { t: 'Dar-ul-Ifta Ahlesunnat', url: 'https://www.daruliftaahlesunnat.net', c: 'Faith', d: 'Scholarly questions' },
  { t: 'Pakistan Bureau of Statistics', url: 'https://www.pbs.gov.pk', c: 'Reference' },
  { t: 'State Bank of Pakistan', url: 'https://www.sbp.org.pk', c: 'Reference' },
  { t: 'NADRA', url: 'https://www.nadra.gov.pk', c: 'Reference', d: 'ID services' },
  { t: 'Pakistan Post tracking', url: 'https://ep.gov.pk', c: 'Reference' },
  { t: 'FIA Cybercrime', url: 'https://complaint.fia.gov.pk', c: 'Reference', d: 'Report cybercrime' },
  { t: 'DigiSkills.pk', url: 'https://digiskills.pk', c: 'Study', d: 'Free skill courses' },
  { t: 'Saylor Academy', url: 'https://www.saylor.org', c: 'Study' },
  { t: 'AnkiWeb', url: 'https://ankiweb.net', c: 'Study', d: 'Desktop SRS companion' },
  { t: 'LibreTexts', url: 'https://libretexts.org', c: 'Study' },
  { t: 'Internet Archive', url: 'https://archive.org', c: 'Reference', d: 'Books, software, media' },
  { t: 'Project Euler', url: 'https://projecteuler.net', c: 'Tech', d: 'Math+programming puzzles' },
];

export const VERIFIED_LINKS: LinkItem[] = [
  { t: 'FBISE — fbise.edu.pk', url: 'https://www.fbise.edu.pk', c: 'Official', d: 'The only official FBISE domain' },
  { t: 'HEC — hec.gov.pk', url: 'https://www.hec.gov.pk', c: 'Official', d: '.gov.pk verified government domain' },
  { t: 'Government of Pakistan', url: 'https://www.pakistan.gov.pk', c: 'Official' },
  { t: 'NADRA', url: 'https://www.nadra.gov.pk', c: 'Official' },
  { t: 'PTA (telecom authority)', url: 'https://www.pta.gov.pk', c: 'Official' },
  { t: 'Pakistan Meteorological Dept', url: 'https://www.pmd.gov.pk', c: 'Official' },
  { t: 'Supreme Court of Pakistan', url: 'https://www.supremecourt.gov.pk', c: 'Official' },
  { t: 'Election Commission', url: 'https://ecp.gov.pk', c: 'Official' },
  { t: 'NUST', url: 'https://nust.edu.pk', c: 'Education' },
  { t: 'QAU', url: 'https://qau.edu.pk', c: 'Education' },
  { t: 'LUMS', url: 'https://lums.edu.pk', c: 'Education' },
  { t: 'IBA Karachi', url: 'https://www.iba.edu.pk', c: 'Education' },
  { t: 'Internet Archive', url: 'https://archive.org', c: 'Archive', d: 'Long-term digital preservation' },
  { t: 'Wayback Machine', url: 'https://web.archive.org', c: 'Archive', d: 'See deleted/changed pages' },
  { t: 'archive.today', url: 'https://archive.ph', c: 'Archive', d: 'Snapshot any page' },
  { t: 'Wikimedia Commons', url: 'https://commons.wikimedia.org', c: 'Archive' },
  { t: 'Quran.com', url: 'https://quran.com', c: 'Faith', d: 'Widely referenced Quran platform' },
  { t: 'Sunnah.com', url: 'https://sunnah.com', c: 'Faith', d: 'Standard hadith references' },
  { t: 'WHO', url: 'https://www.who.int', c: 'Health' },
  { t: 'NIH Pakistan', url: 'https://www.nih.org.pk', c: 'Health' },
  { t: 'RFC Editor', url: 'https://www.rfc-editor.org', c: 'Tech', d: 'Authoritative internet standards' },
  { t: 'IANA port registry', url: 'https://www.iana.org/assignments/service-names-port-numbers', c: 'Tech' },
];

export interface University { name: string; city: string; test: string; fee: string; note: string }
export const UNIVERSITIES: University[] = [
  { name: 'NUST', city: 'Islamabad', test: 'NET (3 attempts/yr)', fee: '≈ Rs 170k–260k/sem (eng.)', note: 'Top for engineering & CS; NET-1 in Dec is your first shot.' },
  { name: 'FAST NUCES', city: 'Multi-campus', test: 'NU entry test / NAT', fee: '≈ Rs 140k–170k/sem', note: 'The CS powerhouse; strong industry pipeline.' },
  { name: 'GIKI', city: 'Topi, Swabi', test: 'GIKI admission test', fee: '≈ Rs 300k+/sem', note: 'Residential engineering; generous need-based aid.' },
  { name: 'PIEAS', city: 'Islamabad', test: 'PIEAS test', fee: 'Low (heavily subsidised)', note: 'Tiny batches, elite faculty; early deadline (May).' },
  { name: 'LUMS', city: 'Lahore', test: 'SAT / LCAT', fee: '≈ Rs 700k+/yr', note: 'NOP scholarship covers full costs if you qualify.' },
  { name: 'COMSATS', city: 'Multi-campus', test: 'NTS NAT', fee: '≈ Rs 110k–140k/sem', note: 'Solid CS at moderate cost; many campuses.' },
  { name: 'GCU Lahore', city: 'Lahore', test: 'Merit (FSc marks)', fee: 'Low (public)', note: 'Historic; strong physics & math departments.' },
  { name: 'PU (Punjab Univ.)', city: 'Lahore', test: 'PU entry test', fee: 'Low (public)', note: 'Huge range of programs; affordable hostels.' },
  { name: 'NED', city: 'Karachi', test: 'NED entry test', fee: 'Low–moderate', note: 'Engineering backbone of Karachi industry.' },
  { name: 'UET Lahore', city: 'Lahore', test: 'ECAT', fee: 'Low (public)', note: 'ECAT opens many Punjab engineering colleges.' },
  { name: 'IBA', city: 'Karachi', test: 'IBA test / SAT', fee: '≈ Rs 400k+/yr', note: 'Business & CS; strong need-based aid (NTHP).' },
  { name: 'QAU', city: 'Islamabad', test: 'QAU entry test', fee: 'Low (public)', note: 'Best public option for natural sciences.' },
  { name: 'ITU Lahore', city: 'Lahore', test: 'ITU entry test / SAT', fee: '≈ Rs 160k–220k/sem', note: 'Focused on CS, AI and software engineering.' },
  { name: 'AIR University', city: 'Islamabad / Kamra', test: 'AU CBT / NAT', fee: '≈ Rs 130k–170k/sem', note: 'Strong CS, cyber security and aerospace tracks.' },
  { name: 'UET Taxila', city: 'Taxila', test: 'ECAT', fee: 'Low (public)', note: 'Public engineering and CS programmes near Rawalpindi/Islamabad.' },
];
export const AID_CHECKLIST = [
  'CNIC / B-Form and father’s CNIC copies ready',
  'FSc Part-I result card (attested copies ×4)',
  'Matric certificate + result card copies',
  'Income certificate / salary slip / affidavit',
  'Two passport-size photos (blue & white background)',
  'Domicile certificate',
  'HEC Ehsaas / BEEF / PEEF scholarship forms reviewed',
  'University-specific need-based aid forms downloaded',
  'Bank account in your own name (for stipends)',
  'Deadline calendar: NET-1 Dec, PIEAS May, NTS monthly',
  'Character certificate and migration/NOC check from college',
  'Scanned PDF copies of all certificates saved offline',
];

export const QUOTES: { q: string; by: string }[] = [
  { q: 'The best among you are those who learn the Quran and teach it.', by: 'Prophet Muhammad ﷺ (Bukhari)' },
  { q: 'Seek knowledge from the cradle to the grave.', by: 'Traditional saying' },
  { q: 'Verily, with hardship comes ease.', by: 'Quran 94:6' },
  { q: 'Read! In the name of your Lord who created.', by: 'Quran 96:1' },
  { q: 'My Lord, increase me in knowledge.', by: 'Quran 20:114' },
  { q: 'Actions are judged by intentions.', by: 'Sahih Bukhari 1' },
  { q: 'The ink of the scholar is more sacred than the blood of the martyr.', by: 'Attributed proverb' },
  { q: 'Do not walk upon the earth exultantly.', by: 'Quran 17:37' },
  { q: 'Indeed, Allah is with the patient.', by: 'Quran 2:153' },
  { q: 'Small deeds done are better than great deeds planned.', by: 'Peter Marshall' },
  { q: 'It always seems impossible until it is done.', by: 'Nelson Mandela' },
  { q: 'Discipline is the bridge between goals and accomplishment.', by: 'Jim Rohn' },
  { q: 'Knowledge without action is like a tree without fruit.', by: 'Traditional saying' },
  { q: 'Make dua for your brother in his absence; it is answered.', by: 'Sahih Muslim' },
];

// Extra links (src/data/linksExtra.ts) — de-duplicated by URL
USEFUL_LINKS.push(...EXTRA_USEFUL_LINKS.filter(l => !USEFUL_LINKS.some(u => u.url === l.url)));
VERIFIED_LINKS.push(...EXTRA_VERIFIED_LINKS.filter(l => !VERIFIED_LINKS.some(u => u.url === l.url)));

const normPsych = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
// Extra content (src/data/contentExtra.ts)
QUOTES.push(...X_QUOTES.filter(x => !QUOTES.some(y => y.q === x.q)));
PSYCH.push(...X_PSYCH.filter(x => !PSYCH.some(y => normPsych(y.t) === normPsych(x.t))));
ETHIC_SCENARIOS.push(...X_ETHIC_SCENARIOS.filter(x => !ETHIC_SCENARIOS.some(y => y.sit === x.sit)));
AID_CHECKLIST.push(...X_AID_CHECKLIST.filter(x => !AID_CHECKLIST.includes(x)));
PSYCH.push(...X_PSYCH2.filter(x => !PSYCH.some(y => normPsych(y.t) === normPsych(x.t))));
CYBER.push(...X_CYBER.filter(x => !CYBER.some(y => y.t === x.t)));
LEGAL_MYTHS.push(...X_LEGAL_MYTHS.filter(x => !LEGAL_MYTHS.some(y => y.myth === x.myth)));

PSYCH.push(...X2_PSYCH.filter(x => !PSYCH.some(y => normPsych(y.t) === normPsych(x.t))));
CYBER.push(...X2_CYBER.filter(x => !CYBER.some(y => y.t === x.t)));
LEGAL_MYTHS.push(...X2_MYTHS.filter(x => !LEGAL_MYTHS.some(y => y.myth === x.myth)));

import { X4_VIRTUES, X4_VICES, X4_LEGAL_MYTHS, X4_ETHIC_SCENARIOS } from '../expansions/contentPack4';
VIRTUES.push(...X4_VIRTUES.filter(x => !VIRTUES.some(y => y.t === x.t)));
VICES.push(...X4_VICES.filter(x => !VICES.some(y => y.t === x.t)));
LEGAL_MYTHS.push(...X4_LEGAL_MYTHS.filter(x => !LEGAL_MYTHS.some(y => y.myth === x.myth)));
ETHIC_SCENARIOS.push(...X4_ETHIC_SCENARIOS.filter(x => !ETHIC_SCENARIOS.some(y => y.sit === x.sit)));

import { X6_CYBER, X6_PSYCH, X6_VIRTUES, X6_VICES, X6_LEGAL_MYTHS, X6_ETHIC_SCENARIOS, X6_UNIVERSITIES, X6_AID_CHECKLIST } from '../expansions/expansionAllSections';
import { X7_CYBER, X7_PSYCH, X7_VIRTUES, X7_VICES, X7_LEGAL_MYTHS, X7_ETHIC_SCENARIOS, X7_UNIVERSITIES, X7_AID_CHECKLIST } from '../expansions/expansionAllSections2';
import { X8_CYBER, X8_PSYCH, X8_VIRTUES, X8_VICES, X8_LEGAL_MYTHS, X8_ETHIC_SCENARIOS, X8_UNIVERSITIES, X8_AID_CHECKLIST } from '../expansions/expansionAllSections3';
import { X9_CYBER, X9_PSYCH, X9_VIRTUES, X9_VICES, X9_LEGAL_MYTHS, X9_ETHIC_SCENARIOS, X9_UNIVERSITIES, X9_AID_CHECKLIST } from '../expansions/expansionAllSections4';
import { X10_CYBER, X10_PSYCH, X10_VIRTUES, X10_VICES, X10_LEGAL_MYTHS, X10_ETHIC_SCENARIOS, X10_UNIVERSITIES, X10_AID_CHECKLIST } from '../expansions/expansionAllSections5';
import { X11_CYBER, X11_PSYCH, X11_VIRTUES, X11_VICES, X11_LEGAL_MYTHS, X11_ETHIC_SCENARIOS, X11_UNIVERSITIES, X11_AID_CHECKLIST } from '../expansions/expansionAllSections6';
import { X12_CYBER, X12_PSYCH, X12_VIRTUES, X12_VICES, X12_LEGAL_MYTHS, X12_ETHIC_SCENARIOS, X12_UNIVERSITIES, X12_AID_CHECKLIST } from '../expansions/expansionAllSections7';
import { X13_CYBER, X13_PSYCH, X13_VIRTUES, X13_VICES, X13_LEGAL_MYTHS, X13_ETHIC_SCENARIOS, X13_UNIVERSITIES, X13_AID_CHECKLIST } from '../expansions/expansionAllSections8';
import { X14_CYBER, X14_PSYCH, X14_VIRTUES, X14_VICES, X14_LEGAL_MYTHS, X14_ETHIC_SCENARIOS, X14_UNIVERSITIES, X14_AID_CHECKLIST } from '../expansions/expansionAllSections9';
import { CYBER_EMPOWER_ITEMS, PSYCH_EMPOWER_ITEMS } from './moduleEmpowerPack';
import { X15_CYBER, X15_PSYCH, X15_LEGAL_MYTHS, X15_ETHIC_SCENARIOS } from '../expansions/expansionAllSections10';
import { X16_CYBER, X16_PSYCH, X16_VIRTUES, X16_VICES, X16_LEGAL_MYTHS, X16_ETHIC_SCENARIOS } from '../expansions/expansionV1151RichData';
import { X18_CYBER, X18_PSYCH } from '../expansions/expansionV1153RichData';
import { X19_CYBER, X19_PSYCH } from '../expansions/expansionV1154Nexus';
import { X20_CYBER, X20_PSYCH, X20_ETHIC_SCENARIOS, X20_ISLAM_LAW, X20_USEFUL_LINKS, X20_VERIFIED_LINKS } from '../expansions/expansionV1160Atlas';
import { X21_CYBER, X21_PSYCH, X21_ETHIC_SCENARIOS, X21_ISLAM_LAW, X21_USEFUL_LINKS, X21_VERIFIED_LINKS } from '../expansions/expansionV1161StudyPack';
const appendUnique = <T>(target: T[], items: T[], keyFn: (item: T) => string) => {
  const seen = new Set(target.map(keyFn));
  for (const item of items) {
    const k = keyFn(item);
    if (!seen.has(k)) {
      seen.add(k);
      target.push(item);
    }
  }
};
appendUnique(CYBER, [...X6_CYBER, ...X7_CYBER, ...X8_CYBER, ...X9_CYBER, ...X10_CYBER, ...X11_CYBER, ...X12_CYBER, ...X13_CYBER, ...X14_CYBER, ...CYBER_EMPOWER_ITEMS, ...X15_CYBER, ...X16_CYBER, ...X18_CYBER, ...X19_CYBER, ...X20_CYBER, ...X21_CYBER], x => normPsych(x.t));
appendUnique(PSYCH, [...X6_PSYCH, ...X7_PSYCH, ...X8_PSYCH, ...X9_PSYCH, ...X10_PSYCH, ...X11_PSYCH, ...X12_PSYCH, ...X13_PSYCH, ...X14_PSYCH, ...PSYCH_EMPOWER_ITEMS, ...X15_PSYCH, ...X16_PSYCH, ...X18_PSYCH, ...X19_PSYCH, ...X20_PSYCH, ...X21_PSYCH], x => normPsych(x.t));
appendUnique(VIRTUES, [...X6_VIRTUES, ...X7_VIRTUES, ...X8_VIRTUES, ...X9_VIRTUES, ...X10_VIRTUES, ...X11_VIRTUES, ...X12_VIRTUES, ...X13_VIRTUES, ...X14_VIRTUES, ...X16_VIRTUES], x => normPsych(x.t));
appendUnique(VICES, [...X6_VICES, ...X7_VICES, ...X8_VICES, ...X9_VICES, ...X10_VICES, ...X11_VICES, ...X12_VICES, ...X13_VICES, ...X14_VICES, ...X16_VICES], x => normPsych(x.t));
appendUnique(LEGAL_MYTHS, [...X6_LEGAL_MYTHS, ...X7_LEGAL_MYTHS, ...X8_LEGAL_MYTHS, ...X9_LEGAL_MYTHS, ...X10_LEGAL_MYTHS, ...X11_LEGAL_MYTHS, ...X12_LEGAL_MYTHS, ...X13_LEGAL_MYTHS, ...X14_LEGAL_MYTHS, ...X15_LEGAL_MYTHS, ...X16_LEGAL_MYTHS], x => normPsych(x.myth));
appendUnique(ETHIC_SCENARIOS, [...X6_ETHIC_SCENARIOS, ...X7_ETHIC_SCENARIOS, ...X8_ETHIC_SCENARIOS, ...X9_ETHIC_SCENARIOS, ...X10_ETHIC_SCENARIOS, ...X11_ETHIC_SCENARIOS, ...X12_ETHIC_SCENARIOS, ...X13_ETHIC_SCENARIOS, ...X14_ETHIC_SCENARIOS, ...X15_ETHIC_SCENARIOS, ...X16_ETHIC_SCENARIOS, ...X20_ETHIC_SCENARIOS, ...X21_ETHIC_SCENARIOS], x => normPsych(x.sit));
USEFUL_LINKS.push(...X20_USEFUL_LINKS.filter(l => !USEFUL_LINKS.some(u => u.url === l.url)));
USEFUL_LINKS.push(...X21_USEFUL_LINKS.filter(l => !USEFUL_LINKS.some(u => u.url === l.url)));
VERIFIED_LINKS.push(...X20_VERIFIED_LINKS.filter(l => !VERIFIED_LINKS.some(u => u.url === l.url)));
VERIFIED_LINKS.push(...X21_VERIFIED_LINKS.filter(l => !VERIFIED_LINKS.some(u => u.url === l.url)));
const NOVA_CREATOR_VERIFIED_LINKS = [
  { t: 'NOVA GitHub Repository', url: 'https://github.com/1149CipherX/NOVA', c: 'Developer & Projects', d: 'Official NOVA source code, changelog & APK releases by Sami (1149CipherX).' },
  { t: 'NOVA Wiki & Docs', url: 'https://github.com/1149CipherX/NOVA/wiki', c: 'Developer & Projects', d: 'Architecture guides, offline setup and feature documentation.' },
  { t: 'PC Connect (GitHub)', url: 'https://github.com/1149CipherX/PC-Connect', c: 'Developer & Projects', d: 'Phone-to-PC bridge & desktop companion project by Sami.' },
  { t: 'Mini Projects (GitHub)', url: 'https://github.com/1149CipherX/mini-projects', c: 'Developer & Projects', d: 'MessageVault, scripts and experimental utilities by 1149CipherX.' },
  { t: 'Sami (@1149CipherX) · GitHub Profile', url: 'https://github.com/1149CipherX', c: 'Developer & Projects', d: 'Developer profile, support link & all public repositories.' },
];
VERIFIED_LINKS.push(...NOVA_CREATOR_VERIFIED_LINKS.filter(l => !VERIFIED_LINKS.some(u => u.url === l.url)));
/** Side-by-side Islamic guidance and Pakistani statutory position for common daily-life topics. */
export const ISLAM_LAW = [...X20_ISLAM_LAW, ...X21_ISLAM_LAW.filter(x => !X20_ISLAM_LAW.some(y => y.topic === x.topic))];
appendUnique(UNIVERSITIES, [...X6_UNIVERSITIES, ...X7_UNIVERSITIES, ...X8_UNIVERSITIES, ...X9_UNIVERSITIES, ...X10_UNIVERSITIES, ...X11_UNIVERSITIES, ...X12_UNIVERSITIES, ...X13_UNIVERSITIES, ...X14_UNIVERSITIES], x => x.name.toLowerCase());
appendUnique(AID_CHECKLIST, [...X6_AID_CHECKLIST, ...X7_AID_CHECKLIST, ...X8_AID_CHECKLIST, ...X9_AID_CHECKLIST, ...X10_AID_CHECKLIST, ...X11_AID_CHECKLIST, ...X12_AID_CHECKLIST, ...X13_AID_CHECKLIST, ...X14_AID_CHECKLIST], x => x);
