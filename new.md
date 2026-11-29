```js
const app = await Flashcards.load("url");
app.export() // JSON
app.import(db)

app.subjects();

app.cards(filter?);
// filter = "#id" or "<subj.chapter><subj.chapter> search"
// app.cards("<maths> diagonalisation");
// app.cards("<maths.Geometry>");
// app.cards("<maths.Geometry><physics>");
// app.cards("moment dipolaire");
// app.cards("#id");

const stats = app.stats(filter?);
// {
//   total, new, learning, review, relearning,
//   due, notDue,
//   dueNew, dueLearning, dueReview, dueRelearning,
//   subjects: [
//     {
//       name, total, new, learning, review, relearning,
//       due, notDue, dueNew, dueLearning, dueReview, dueRelearning,
//       chapters: [
//         { name, id, total, new, learning, review, relearning,
//           due, notDue, dueNew, dueLearning, dueReview, dueRelearning }
//       ]
//     }
//   ]
// }

const session = app.review(filter?);
session.current,
session.done
session.reviewed // count
session.ratings // { again: 0, hard: 0, good: 0, easy: 0 }
session.startedAt
session.rate(rating) // 1-4 or "again" | "hard" | "good" | "easy"

{
    card,
    due,
    next,
}
session.preview(rating?) // if no rating provided, returns the 4 outcomes
{
    due,
    stability,
    difficulty,
    state,
}
```

Card selection

1. learning / relearning
2. review
3. new

(earliest due first)
