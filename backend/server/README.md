# Testing

Prerequisites:
- Install `cargo-watch`
    - `cargo install cargo-watch`

In one terminal, run the server: 
(make sure you're in the server directory)

`cargo watch -q -c -w src/ -x run`

In another terminal, run the tests:
(make sure you're in the server directory)

`cargo watch -q -c -w tests/ -x "test -q test_simple -- --nocapture"`

