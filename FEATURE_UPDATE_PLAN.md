# Feature Update Plan

## Feature 1: Progress Summary Grid (Dots/Grid Icon)

### What it does

- Adds a grid icon (⊞) button next to the question counter in the top bar
- Clicking it opens an overlay showing all questions in a grid
- Each question shows status: Answered (blue), Not Answered (gray), Flagged (red flag icon)
- Click any question number to jump directly to that question
- Shows summary: "0 Answered | 1 Not answered | 13 Not read | 0 Flagged"

### Implementation

1. Add grid icon button to nav-top-bar (right side)
2. Create overlay modal with:
   - Header: "Progress summary"
   - Filter tabs: Show all | Answered | Not answered | Not read | Flagged
   - Grid of question numbers (1-14) with status colors
   - Click handler to navigate to question and close overlay
3. Track answered status in Ansgiven array
4. Track flagged status in flagged array
5. Update grid when answers change

## Feature 2: Reading MCQ Sub-Question Navigation

### What it does

- For `reading_mcq` type questions, show only ONE sub-question at a time
- Passage stays fixed on left side
- Right side shows: current sub-question with its options
- Add mini Back/Next arrows at bottom of right panel to navigate between sub-questions
- Show "Question 1 of 4" counter for sub-questions
- Main Back/Next buttons navigate to previous/next main question

### Implementation

1. Modify `createReadingMCQ` to:
   - Create sub-question pages (one per question)
   - Add sub-navigation controls at bottom of right panel
   - Track current sub-question index
   - Show/hide sub-questions based on index
2. Save answers per sub-question as before
3. Main navigation moves to next main question after all sub-questions answered (or user clicks main Next)

## Files to modify

- `PS 1/questions.js`:
  - Add CSS for progress grid overlay
  - Add `showProgressGrid()` function
  - Add grid icon button in `loadAllQuestions()`
  - Modify `createReadingMCQ()` for sub-navigation
  - Update `navigateTo()` to update grid status
  - Update `saveAnswer()` to update grid status

## Visual Design

- Grid overlay: white modal with semi-transparent backdrop
- Question boxes: 40x40px squares with numbers
- Colors: Blue (#1a3a6b) = answered, Gray (#ddd) = not answered, Red flag = flagged
- Sub-navigation: small arrows at bottom of right panel, minimal and clean
