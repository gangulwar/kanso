package com.gangulwar.data

import com.gangulwar.models.*

data class SkillSeed(
    val title: String,
    val why: String,
    val minutes: Int,
    val difficulty: Difficulty,
    val unlocks: String,
    val video: String,
    val guide: String,
)

data class PlanTemplate(
    val hobby: String,
    val milestone: String,
    val skills: List<SkillSeed>,
    val spares: List<SkillSeed>,
    val achievements: List<Achievement>,
)

object PlanTemplates {

    fun forHobby(input: String): PlanTemplate {
        val key = input.trim().lowercase()
        return templates.entries.firstOrNull { key.contains(it.key) }?.value
            ?: generic(input.trim().replaceFirstChar { it.uppercase() })
    }

    fun seedToSkill(seed: SkillSeed, index: Int): Skill {
        val slug = seed.title.lowercase().replace(Regex("[^a-z]+"), "-")
        return Skill(
            id = "skill-$index-$slug",
            title = seed.title,
            why = seed.why,
            minutes = seed.minutes,
            difficulty = seed.difficulty,
            status = if (index == 0) SkillStatus.CURRENT else SkillStatus.UPCOMING,
            unlocks = seed.unlocks,
            resources = listOf(
                Resource("r-$index-v", ResourceKind.VIDEO, seed.video, "5 min"),
                Resource("r-$index-g", ResourceKind.GUIDE, seed.guide, "3 min read"),
            ),
        )
    }

    private val templates: Map<String, PlanTemplate> = mapOf(
        "guitar" to PlanTemplate(
            hobby = "Guitar",
            milestone = "Play your first full song",
            skills = listOf(
                SkillSeed("Basic Open Chords", "Five chords cover 80% of popular songs — everything builds on these.", 15, Difficulty.EASY, "Play 5 open chords", "The 5 chords you actually need", "Open chord cheat sheet"),
                SkillSeed("Smooth Chord Switching", "Needed to play songs smoothly instead of stopping between chords.", 12, Difficulty.MEDIUM, "Switch chords without pausing", "Chord transition drills", "The pivot finger trick"),
                SkillSeed("Steady Strumming Patterns", "Two strumming patterns make any chord progression sound like music.", 10, Difficulty.EASY, "Strum in rhythm with a song", "Down-down-up-up-down-up explained", "Strumming patterns guide"),
                SkillSeed("Reading Chord Charts", "Lets you learn any song from the internet in minutes.", 8, Difficulty.EASY, "Learn new songs on your own", "How to read chord sheets fast", "Chord chart symbols"),
                SkillSeed("Your First Full Song", "Playing a real song end to end is the moment it stops being practice.", 20, Difficulty.MEDIUM, "Play a full song for friends", "3-chord songs to start with", "Song practice checklist"),
                SkillSeed("Playing While Singing", "The party trick — keeps the rhythm going while you carry the tune.", 15, Difficulty.HARD, "Sing and play at the same time", "Splitting your attention", "Easy songs to sing along"),
            ),
            spares = listOf(
                SkillSeed("Two-Chord Songs", "Real songs with just two chords — momentum beats perfection.", 10, Difficulty.EASY, "Play simple two-chord songs", "Famous two-chord songs", "Two-chord practice loop"),
                SkillSeed("One-Finger Power Chords", "A simpler chord shape that still sounds great with any song.", 8, Difficulty.EASY, "Play along using power chords", "Power chords in 5 minutes", "Power chord shapes"),
            ),
            achievements = listOf(
                Achievement("g1", "First Strum", "Mastered your first guitar skill", 1),
                Achievement("g2", "Chord Master", "Chords are officially yours", 3),
                Achievement("g3", "Living Room Star", "Ready to play for an audience", 5),
            ),
        ),
        "chess" to PlanTemplate(
            hobby = "Chess",
            milestone = "Beat a friend in a real game",
            skills = listOf(
                SkillSeed("Opening Principles", "Three simple rules beat memorizing openings — control center, develop, castle.", 10, Difficulty.EASY, "Start every game with a solid position", "Opening principles in 5 minutes", "The 3 golden rules"),
                SkillSeed("Spotting Hanging Pieces", "Most casual games are decided by free pieces — take theirs, protect yours.", 12, Difficulty.EASY, "Stop losing pieces for free", "Blunder-proof your game", "Hanging piece drills"),
                SkillSeed("Basic Tactics: Forks & Pins", "Two patterns that win material in almost every amateur game.", 15, Difficulty.MEDIUM, "Win material with simple tactics", "Forks and pins explained", "Tactic pattern workbook"),
                SkillSeed("Simple Checkmate Patterns", "Winning positions mean nothing if you can't finish the game.", 12, Difficulty.MEDIUM, "Convert a winning position to checkmate", "Ladder mate & back rank mate", "Essential mating patterns"),
                SkillSeed("When to Trade Pieces", "Knowing what to trade (and what to keep) quietly wins endgames.", 10, Difficulty.MEDIUM, "Make trades that favor you", "Trading rules of thumb", "Good trade vs bad trade"),
                SkillSeed("King & Pawn Endgames", "The most common endgame — win it and you win the games that go long.", 15, Difficulty.HARD, "Win drawn-looking endgames", "Opposition explained simply", "Pawn endgame basics"),
            ),
            spares = listOf(
                SkillSeed("The Scholar's Mate Defense", "One pattern that stops the most common beginner attack cold.", 6, Difficulty.EASY, "Defend against early queen attacks", "Stopping Scholar's Mate", "Early attack defense"),
                SkillSeed("Counting Attackers & Defenders", "A simple counting habit that replaces complicated calculation.", 8, Difficulty.EASY, "Know when a capture is safe", "The counting method", "Safe capture checklist"),
            ),
            achievements = listOf(
                Achievement("c1", "First Move", "Mastered your first chess skill", 1),
                Achievement("c2", "Tactician", "You see what others miss", 3),
                Achievement("c3", "Friend Slayer", "Your friends should be worried", 5),
            ),
        ),
        "photo" to PlanTemplate(
            hobby = "Photography",
            milestone = "Shoot a photo people ask about",
            skills = listOf(
                SkillSeed("Light Before Everything", "Great light beats a great camera — learn to see it first.", 10, Difficulty.EASY, "Find flattering light anywhere", "Seeing light in 5 minutes", "Golden hour guide"),
                SkillSeed("Composition: Rule of Thirds", "One framing habit that instantly makes photos look intentional.", 8, Difficulty.EASY, "Frame shots that feel balanced", "Rule of thirds explained", "Composition cheat sheet"),
                SkillSeed("Locking Focus & Exposure", "The difference between a snapshot and a sharp, well-lit photo.", 10, Difficulty.EASY, "Get sharp, correctly exposed shots", "Tap-to-focus mastery", "Exposure basics"),
                SkillSeed("Shooting Portraits", "People are the photos you'll actually share — angles and light matter most.", 15, Difficulty.MEDIUM, "Take portraits people love", "Portrait angles that flatter", "Portrait lighting guide"),
                SkillSeed("Simple Editing Workflow", "Two minutes of editing does more than an expensive lens.", 12, Difficulty.MEDIUM, "Edit photos to look professional", "5-step phone edit", "Editing do's and don'ts"),
                SkillSeed("Telling a Story in One Frame", "The skill that separates pretty pictures from memorable ones.", 15, Difficulty.HARD, "Shoot photos with a point of view", "Storytelling in photos", "One-frame story exercises"),
            ),
            spares = listOf(
                SkillSeed("Clean Backgrounds", "The fastest fix for cluttered photos — move your feet, not your settings.", 6, Difficulty.EASY, "Shoot clutter-free photos", "Background awareness drill", "Declutter your frame"),
            ),
            achievements = listOf(
                Achievement("p1", "First Click", "Mastered your first photo skill", 1),
                Achievement("p2", "Light Chaser", "You see light like a pro", 3),
                Achievement("p3", "Gallery Worthy", "Your shots turn heads", 5),
            ),
        ),
        "cook" to PlanTemplate(
            hobby = "Cooking",
            milestone = "Cook a dinner guests remember",
            skills = listOf(
                SkillSeed("Knife Basics", "Even cuts cook evenly — and prep stops being the annoying part.", 12, Difficulty.EASY, "Chop fast and safely", "Knife grip & rock chop", "Knife skills guide"),
                SkillSeed("Salt, Fat, Acid, Heat", "Four levers that fix 90% of bland food without a recipe.", 10, Difficulty.EASY, "Fix bland food on the fly", "The four elements explained", "Seasoning cheat sheet"),
                SkillSeed("Pan Heat Control", "Most ruined dishes are heat problems, not recipe problems.", 10, Difficulty.MEDIUM, "Sear, sauté, and never burn garlic again", "Reading your pan", "Heat control basics"),
                SkillSeed("One Master Sauce", "A single pan sauce makes weeknight food taste like restaurant food.", 15, Difficulty.MEDIUM, "Make a pan sauce from anything", "The pan sauce formula", "Sauce ratios guide"),
                SkillSeed("Cooking Without Recipes", "Templates beat recipes — learn the pattern, improvise the rest.", 12, Difficulty.MEDIUM, "Cook a meal from whatever's in the fridge", "Template cooking", "Improvisation frameworks"),
                SkillSeed("Timing a Full Meal", "The real skill of dinner parties — everything hot, all at once.", 15, Difficulty.HARD, "Serve a multi-dish meal on time", "Backwards planning a meal", "Meal timing worksheet"),
            ),
            spares = listOf(
                SkillSeed("Ten-Minute Upgrades", "Small finishing touches — herbs, zest, crunch — that look like skill.", 8, Difficulty.EASY, "Make simple food look impressive", "Finishing touches", "Plating in 2 minutes"),
            ),
            achievements = listOf(
                Achievement("k1", "Prep Cook", "Mastered your first kitchen skill", 1),
                Achievement("k2", "Stove Whisperer", "The pan obeys you now", 3),
                Achievement("k3", "Dinner Party Ready", "Guests will ask for seconds", 5),
            ),
        ),
    )

    private fun generic(hobby: String) = PlanTemplate(
        hobby = hobby,
        milestone = "Reach casual confidence in $hobby",
        skills = listOf(
            SkillSeed("Core Fundamentals", "The 20% of $hobby basics that show up in everything else.", 12, Difficulty.EASY, "Understand the fundamentals", "Fundamentals crash course", "Beginner's field guide"),
            SkillSeed("Essential Technique", "The single technique practitioners use most, isolated and drilled.", 12, Difficulty.MEDIUM, "Perform the core technique", "Core technique breakdown", "Common mistakes guide"),
            SkillSeed("Deliberate Practice Loop", "A 10-minute practice structure that compounds faster than tutorials.", 10, Difficulty.EASY, "Practice efficiently on your own", "Practice loop setup", "Feedback techniques"),
            SkillSeed("Your First Real Project", "A small finished thing teaches more than ten tutorials.", 20, Difficulty.MEDIUM, "Complete a real project end to end", "First project walkthrough", "Project checklist"),
            SkillSeed("Fixing Common Mistakes", "Knowing the top 5 beginner mistakes lets you skip months of plateau.", 10, Difficulty.MEDIUM, "Self-correct like an intermediate", "Top beginner mistakes", "Self-review guide"),
            SkillSeed("Performing Under Pressure", "Doing it in front of others is its own skill — and the fun part.", 15, Difficulty.HARD, "Show off your $hobby confidently", "Confidence techniques", "Showcase preparation"),
        ),
        spares = listOf(
            SkillSeed("Simplified Technique", "An easier variation that gets you 80% of the result today.", 8, Difficulty.EASY, "Use the simplified technique", "The shortcut version", "Simplified practice guide"),
        ),
        achievements = listOf(
            Achievement("x1", "First Step", "Mastered your first skill", 1),
            Achievement("x2", "Momentum", "Three skills down — it's working", 3),
            Achievement("x3", "Good Enough", "You reached casual mastery", 5),
        ),
    )
}
