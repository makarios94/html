# Set up the waitlist form (about 5 minutes)

One script builds the Google Form, the linked Google Sheet, the Status column and the auto "Waitlist" status. You only paste and click.

## Steps

1. Go to script.google.com while signed in to the Google account you want to own the form. Click **New project**.
2. Delete the sample code. Paste all of `create-waitlist-form.gs`. Click **Save**.
3. In the function dropdown at the top, pick **setUp**, then click **Run**.
4. Google asks for permission (Forms, Sheets, triggers). Click **Review permissions**, choose your account. If you see "Google hasn't verified this app", click **Advanced**, then **Go to project (unsafe)**. That warning appears because you wrote the script yourself.
5. Open **Execution log**. It shows three links:
   - **SHARE THIS form link**: the one for posts, DMs and bio.
   - **Edit the form**: to change wording later.
   - **Work from this sheet**: bookmark it on your phone.
6. Pick **addTwoTestEntries** in the dropdown and click **Run**.
7. Open the sheet. Check:
   - [ ] Two rows starting with "TEST"
   - [ ] Status shows **Waitlist** on both
   - [ ] The Status cell is a dropdown with the 5 options
8. Delete the two TEST rows (right-click the row number, **Delete row**).
9. Open the form link on your phone and submit one real entry yourself. Delete that row too.

If the form link says the form is not accepting responses, open the edit link and click **Publish** at the top right.

## Sheet columns

Timestamp, the 8 form answers, then four columns you fill in:

| Column | What goes in it |
| --- | --- |
| Status | Waitlist, Details sent, Deposit paid, Paid in full, Declined |
| Amount received (NGN) | Total confirmed in your bank app so far, for example 40000 |
| Verified in bank app | Date and time you checked |
| Notes | Seat type, balance due, anything from the chat |

Status rows change colour: yellow for Details sent, amber for Deposit paid, green for Paid in full, grey for Declined. Count green and amber rows for the 15 December checkpoint (target: 5+ paid seats).

## Seat count

The sheet shows seats taken at a glance if you add this in any empty cell, for example in a second tab:

```
=COUNTIF(Waitlist!J:J,"Paid in full")+COUNTIF(Waitlist!J:J,"Deposit paid")
```

Column J is Status if you did not change the form. Check the letter in your sheet.
