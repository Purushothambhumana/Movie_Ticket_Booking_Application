import React, { useState, useEffect, useContext } from 'react';
import { Container, Row, Col, Card, Form } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import movieService from '../../services/movieService';
import { CityContext } from '../../context/CityContext';

const Home = () => {
    const navigate = useNavigate();
    const [movies, setMovies] = useState([]);
    const { selectedCity, setSelectedCity } = useContext(CityContext);
    const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Pune'];

    useEffect(() => {
        loadMovies();
    }, []);

    const loadMovies = async () => {
        try {
            const data = await movieService.getMoviesByStatus('NOW_SHOWING');
            setMovies(data);
        } catch (error) {
            console.error('Error loading movies:', error);
        }
    };

    const handleMovieClick = (movieId) => {
        navigate(`/movies/${movieId}`);
    };

    return (
        <>
            <div style={{ backgroundColor: 'var(--bms-light-gray)', padding: '2rem 0' }}>
                <Container>
                    <Row className="align-items-center">
                        <Col md={6}>
                            <h1 style={{ color: 'var(--bms-dark-gray)' }}>
                                Welcome to Bhumana'Show
                            </h1>
                            <p className="text-muted">Book your favorite movies now!</p>
                        </Col>
                        <Col md={6}>
                            <Form.Group>
                                <Form.Label className="fw-bold">Select Your City</Form.Label>
                                <Form.Select
                                    value={selectedCity}
                                    onChange={(e) => setSelectedCity(e.target.value)}
                                    style={{ borderColor: 'var(--bms-red)' }}
                                >
                                    {cities.map(city => (
                                        <option key={city} value={city}>{city}</option>
                                    ))}
                                </Form.Select>
                            </Form.Group>
                        </Col>
                    </Row>
                </Container>
            </div>

            <Container className="mt-4">
                <h2 className="mb-4" style={{ color: 'var(--bms-dark-gray)' }}>
                    Movies Now Showing
                </h2>
                <Row>
                    {movies.length > 0 ? (
                        movies.map((movie) => (
                            <Col key={movie.id} md={3} className="mb-4">
                                <Card
                                    className="movie-card"
                                    onClick={() => handleMovieClick(movie.id)}
                                >
                                    <Card.Img
                                        variant="top"
                                        src={movie.posterUrl || 'https://via.placeholder.com/300x400?text=' + movie.title}
                                        className="movie-poster"
                                    />
                                    <Card.Body>
                                        <Card.Title className="movie-title">{movie.title}</Card.Title>
                                        <Card.Text className="movie-genre">
                                            {movie.genre} • {movie.language}
                                        </Card.Text>
                                        <span className="badge bg-secondary">{movie.certification}</span>
                                    </Card.Body>
                                </Card>
                            </Col>
                        ))
                    ) : (
                        <Col>
                            <p className="text-center text-muted">No movies available</p>
                        </Col>
                    )}
                </Row>
            </Container>
        </>
    );
};

export default Home;
