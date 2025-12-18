# README SD

Table of contents:
- [My Implementation](#my-implementation)
- [Improvements (TODOs)](#improvements-todos)
- [Issues Encountered](#issues-encountered)
- [Micro Challenge D](#i-felt-bored-and-decided-to-complete-the-micro-challenge-d)

## My Implementation

1. I had a bit of a learning curve getting famliar with `graphql` and `tanstack`
1. I was not able to run the project using the reverse proxy, so I did some changes to be able to run the project using direct urs to the frontend (`http://localhost:5173`) and graphql (`http://localhost:4000/graphql`)
1. Brainstorm on all the possible cases when to show / hide the `Register` and `Cancel Registration` buttons
1. I started my implementation by adding the `Register` button to the front end, then add the logic on when to hide / show the button
1. Then I added the `Cancel Registration` button, thne added the logic to show / hide the button on the front end
1. I have implemented a `me` query to have access to the currently logged in user
1. I have then implemented the `registerForEvent` mutation and wired it to the frontend
1. I have then implemented the `cancelEventRegistration` mutation and wired it to the frontend
1. I made sure that the `registerForEvent` and `cancelEventRegistration` both invalidated the `event` query (to show the up to date event data), and each mutation resets the other as they are mutually exclusive
1. I enhanced the `registerForEvent` and included a transaction to ensure double booking for the last spot will not happen

# Improvements (TODOs)
- Tackle the optimistic registration confirmation

# Issues encountered
- please check `MY_NOTES.md` file at the root level of this project

# I felt bored and decided to complete the micro challenge D
- please check `CHALLENGE_D.md` for my solution