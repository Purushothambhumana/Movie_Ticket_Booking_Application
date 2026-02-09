import React, { useState, useEffect, useContext } from 'react';
import { Container, Row, Col, Card, Button, Badge, Form } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import movieService from '../../services/movieService';
import showService from '../../services/showService';
import { CityContext } from '../../context/CityContext';

const MovieDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [movie, setMovie] = useState(null);
    const [shows, setShows] = useState([]);
    const { selectedCity, setSelectedCity } = useContext(CityContext);
    const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Pune'];


    useEffect(() => {
        loadMovieDetails();
        loadShows();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id, selectedCity]);

    const loadMovieDetails = async () => {
        try {
            const data = await movieService.getMovieById(id);
            setMovie(data);
        } catch (error) {
            console.error('Error loading movie details:', error);
        }
    };

    const loadShows = async () => {
        try {
            const data = await showService.getShowsByMovieAndCity(id, selectedCity);
            setShows(data);
        } catch (error) {
            console.error('Error loading shows:', error);
        }
    };

    const handleShowSelection = (showId) => {
        navigate(`/seat-selection/${showId}`);
    };

    if (!movie) {
        return <Container className="mt-5"><p>Loading...</p></Container>;
    }

    // Group shows by theatre
    const showsByTheatre = shows.reduce((acc, show) => {
        if (!acc[show.theatreName]) {
            acc[show.theatreName] = [];
        }
        acc[show.theatreName].push(show);
        return acc;
    }, {});

    return (
        <Container className="mt-4">
            {/* City Selector */}
            <Row className="mb-4">
                <Col md={12}>
                    <div className="d-flex align-items-center justify-content-between p-3" style={{ backgroundColor: 'var(--bms-light-gray)', borderRadius: '8px' }}>
                        <h5 className="mb-0" style={{ color: 'var(--bms-dark-gray)' }}>Select Your City</h5>
                        <Form.Select
                            value={selectedCity}
                            onChange={(e) => setSelectedCity(e.target.value)}
                            style={{ width: '200px', borderColor: 'var(--bms-red)' }}
                        >
                            {cities.map(city => (
                                <option key={city} value={city}>{city}</option>
                            ))}
                        </Form.Select>
                    </div>
                </Col>
            </Row>

            <Row>
                <Col md={3}>
                    <img
                        src={movie.posterUrl || 'https://via.placeholder.com/300x400?text=' + movie.title}
                        alt={movie.title}
                        className="img-fluid rounded"
                    />
                </Col>
                <Col md={9}>
                    <h1>{movie.title}</h1>
                    <div className="mb-3">
                        <Badge bg="secondary" className="me-2">{movie.certification}</Badge>
                        <Badge bg="info">{movie.language}</Badge>
                    </div>
                    <p><strong>Genre:</strong> {movie.genre}</p>
                    <p><strong>Duration:</strong> {movie.duration} minutes</p>
                    <p><strong>Release Date:</strong> {new Date(movie.releaseDate).toLocaleDateString()}</p>
                    <p className="mt-3">{movie.description}</p>
                </Col>
            </Row>

            <hr className="my-5" />

            <h3 className="mb-4">Select Theatre & Show Time</h3>
            {Object.keys(showsByTheatre).length > 0 ? (
                Object.entries(showsByTheatre).map(([theatreName, theatreShows]) => (
                    <Card key={theatreName} className="mb-3">
                        <Card.Body>
                            <h5>{theatreName}</h5>
                            <div className="d-flex flex-wrap gap-2 mt-3">
                                {theatreShows.map((show) => (
                                    <Button
                                        key={show.id}
                                        variant="outline-success"
                                        onClick={() => handleShowSelection(show.id)}
                                    >
                                        {new Date(`2000-01-01T${show.showTime}`).toLocaleTimeString([], {
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}
                                    </Button>
                                ))}
                            </div>
                        </Card.Body>
                    </Card>
                ))
            ) : (
                <p className="text-muted">No shows available for this movie in {selectedCity}</p>
            )}
        </Container>
    );
};

export default MovieDetails;
