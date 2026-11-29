# FilmTracker

FilmTracker is a full-stack web application designed for browsking, discovering and tracking movies.
The application integrates the TMDB API with a relational PostgreSQL database and provides
a REST API and a React-based user interface.

> Project status: In development


## Tech Stack

### Backend
- Python
- FastAPI
- REST API
- Swagger / OpenAPI

### Frontend
- React
- JavaScript
- HTML & CSS
- Vite

### Database
- PostgreSQL
- SQL
- Relational database design

### Current Features
- Importing movie data from the TMDB API
- Storing movie information in a relational database
- Browsing movies
- Displaying detailed movie information
- Managing relationships between movies, genres, actors and directors
- Retrieving movie data through REST API endpoints
- Interactive API documentation with Swagger UI

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/films` | Retrieve a list of movies |
| GET | `/films/{id}` | Retrieve detailed movie information |

## Planned Features

- User registration and authentication
- Personal movie lists
- Watchlist and watched movies
- Movie ratings and reviews
- Movie search and filtering
- Improved user interface

## Screenshots

### Movie Browser

![Movie Browser](screenshots/browser.jpg)

### Movie Details

Detailed movie view including a plot summary,
director, cast, genres and runtime.

![Movie Details](screenshots/details.png)

## Credits & Attribution

Movie data and posters are provided by
[The Movie Database (TMDB)](https://www.themoviedb.org/).

This product uses the TMDB API but is not endorsed or certified by TMDB.

All movie posters belong to their respective rights holders.

This project is developed for educational and non-commercial purposes.
