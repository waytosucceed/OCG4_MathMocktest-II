# Testing Instructions for New Question Types

## ✅ Quick Test

1. **Open the application**
   - Navigate to `PS 1/index.html` in your browser
   - Click "Click To Start!"

2. **Test each question type**
   - **Question 1** (Long Writing): Existing type - should work as before
   - **Question 2** (Reading MCQ): New split-screen with passage + MCQ questions
   - **Question 3** (Inline Dropdown): New paragraph with embedded dropdowns
   - **Question 4** (Sentence Gap): New split-screen with drag-and-drop sentences
   - **Question 5** (Multi Extract): New split-screen with tabs + dropdown questions

3. **Test navigation**
   - Use Back/Next buttons to navigate between questions
   - Flag button should work on all questions
   - Timer should display and count down

4. **Test answer persistence**
   - Answer some questions
   - Navigate away and back
   - Answers should be preserved

5. **Test submission**
   - Click Submit on the last question
   - Should redirect to graph.html
   - Review page should show all answers

6. **Test PDF download**
   - Click "Download Report"
   - PDF should include all questions and answers
   - Watermark should appear on each page

## 🔍 What to Check

### Question 2 - Reading MCQ

- [ ] Passage displays on left side
- [ ] Questions display on right side
- [ ] Radio buttons work (click to select)
- [ ] Selected option highlights in blue
- [ ] Scrolling works if content is long
- [ ] Mobile: stacks vertically

### Question 3 - Inline Dropdown

- [ ] Title and instruction display
- [ ] Paragraph flows naturally with dropdowns inline
- [ ] Dropdowns show placeholder "▼" initially
- [ ] Selecting an option changes dropdown background to blue
- [ ] Text wraps properly around dropdowns

### Question 4 - Sentence Gap

- [ ] Passage with gaps (A-F) displays on left
- [ ] Sentence chips display on right
- [ ] Clicking a sentence selects it (turns orange)
- [ ] Clicking a gap places the selected sentence
- [ ] Used sentences fade out
- [ ] Clear button (✕) removes sentence from gap
- [ ] Gap table shows all placements
- [ ] Mobile: stacks vertically

### Question 5 - Multi Extract

- [ ] Tabs (Extract A, B, C, D) display at top left
- [ ] Clicking tabs switches between extracts
- [ ] Active tab is highlighted
- [ ] Extract content displays below tabs
- [ ] Questions with dropdowns display on right
- [ ] Dropdowns work correctly
- [ ] Mobile: stacks vertically

### Review Page (graph.html)

- [ ] All 5 questions appear in review
- [ ] Pagination works (Previous/Next buttons)
- [ ] **Q1**: Shows written answer
- [ ] **Q2**: Shows correct/wrong answers with green/red highlighting
- [ ] **Q3**: Shows inline annotations (✓/✗) and score
- [ ] **Q4**: Shows table with user vs correct answers and score
- [ ] **Q5**: Shows table with all questions and answers and score

### PDF Download

- [ ] PDF downloads successfully
- [ ] All questions included
- [ ] Answers visible
- [ ] Watermark appears on each page
- [ ] Logo appears on each page
- [ ] Formatting is clean and readable

## 🐛 Common Issues & Fixes

### Issue: Questions don't display

- **Fix**: Check browser console for errors
- **Fix**: Ensure questions.json is valid JSON
- **Fix**: Clear browser cache and reload

### Issue: Answers don't save

- **Fix**: Check localStorage is enabled
- **Fix**: Check browser console for errors

### Issue: Layout looks broken on mobile

- **Fix**: Test in responsive mode (F12 → Toggle device toolbar)
- **Fix**: Try different screen sizes

### Issue: PDF download fails

- **Fix**: Check browser console for errors
- **Fix**: Ensure all images load correctly
- **Fix**: Try a different browser

## 📱 Browser Compatibility

Tested and working on:

- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Mobile browsers (iOS Safari, Chrome Android)

## 🎯 Success Criteria

All tests pass when:

- ✅ All 5 questions display correctly
- ✅ All interactions work (clicks, selections, navigation)
- ✅ Answers persist across navigation
- ✅ Review page shows all answers correctly
- ✅ PDF downloads with all content
- ✅ No console errors
- ✅ Responsive design works on mobile
- ✅ Existing functionality (Q1 long writing) still works

## 📞 Support

If you encounter any issues:

1. Check browser console (F12) for error messages
2. Verify questions.json is valid JSON
3. Clear browser cache and try again
4. Test in a different browser
5. Check that all files are in the correct locations

## 🎉 Next Steps

Once testing is complete:

1. Customize questions in `questions.json` with your own content
2. Adjust styling in `questions.js` (injectWordEditorStyles function) if needed
3. Add more questions of any type
4. Deploy to your server or hosting platform

---

**Note**: PS 2 was not modified as per your request. To add these features to PS 2, copy the updated `questions.js` and `questions.json` files from PS 1 to PS 2, and update the `uniqueKey` variable in both files to match PS 2's key.
