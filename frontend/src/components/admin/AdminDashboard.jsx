import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Nav, Tab, Form, Button, Table, Alert, Badge } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import movieService from '../../services/movieService';
import theatreService from '../../services/theatreService';
import showService from '../../services/showService';
import authService from '../../services/authService';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('movies');
    const [message, setMessage] = useState('');
    const [movies, setMovies] = useState([]);
    const [theatres, setTheatres] = useState([]);
    const [screens, setScreens] = useState([]);
    const [shows, setShows] = useState([]);
    const [editingMovieId, setEditingMovieId] = useState(null);

    // Multi-select state
    const [selectedMovies, setSelectedMovies] = useState([]);
    const [selectedTheatres, setSelectedTheatres] = useState([]);
    const [selectedScreens, setSelectedScreens] = useState([]);
    const [selectedShows, setSelectedShows] = useState([]);

    // Movie form state
    const [movieForm, setMovieForm] = useState({
        title: '',
        description: '',
        duration: '',
        language: '',
        genre: '',
        posterUrl: '',
        releaseDate: '',
        status: 'NOW_SHOWING',
        certification: 'U',
    });

    // Theatre form state
    const [theatreForm, setTheatreForm] = useState({
        name: '',
        city: '',
        address: '',
    });

    // Screen form state
    const [screenForm, setScreenForm] = useState({
        theatreId: '',
        screenNumber: '',
        totalSeats: '',
        rows: 10,
        seatsPerRow: 15,
    });

    // Show form state
    const [showForm, setShowForm] = useState({
        movieId: '',
        screenId: '',
        showDate: '',
        showTime: '',
        price: '',
    });

    useEffect(() => {
        if (activeTab === 'movies') {
            loadMovies();
        } else if (activeTab === 'theatres') {
            loadTheatres();
        } else if (activeTab === 'screens') { // Added this condition
            loadScreens();
        } else if (activeTab === 'shows') {
            loadShows();
        }
    }, [activeTab]);

    if (!authService.isAdmin()) {
        navigate('/');
        return null;
    }

    const loadMovies = async () => {
        try {
            const response = await movieService.getAllMovies();
            setMovies(response?.data || response || []);
        } catch (error) {
            console.error('Error loading movies:', error);
            setMovies([]);
        }
    };

    const loadTheatres = async () => {
        try {
            const response = await theatreService.getAllTheatres();
            setTheatres(response?.data || response || []);
        } catch (error) {
            console.error('Error loading theatres:', error);
            setTheatres([]);
        }
    };

    const loadScreens = async () => {
        try {
            const response = await theatreService.getAllTheatres();
            const allTheatres = response?.data || response || [];
            // Get screens for all theatres
            const allScreens = [];
            for (const theatre of allTheatres) {
                try {
                    const screenResponse = await theatreService.getScreensByTheatreId(theatre.id);
                    const theatreScreens = (screenResponse?.data || screenResponse || []).map(screen => ({
                        ...screen,
                        theatreName: theatre.name,
                        theatreCity: theatre.city
                    }));
                    allScreens.push(...theatreScreens);
                } catch (err) {
                    console.error(`Error loading screens for theatre ${theatre.id}:`, err);
                }
            }
            setScreens(allScreens);
        } catch (error) {
            console.error('Error loading screens:', error);
            setScreens([]);
        }
    };

    const loadShows = async () => {
        try {
            const response = await showService.getAllShows();
            setShows(response?.data || response || []);
        } catch (error) {
            console.error('Error loading shows:', error);
            setShows([]);
        }
    };

    const handleMovieSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingMovieId) {
                // Update existing movie
                await movieService.updateMovie(editingMovieId, movieForm);
                setMessage('Movie updated successfully!');
                setEditingMovieId(null);
            } else {
                // Create new movie
                await movieService.createMovie(movieForm);
                setMessage('Movie added successfully!');
            }
            setMovieForm({
                title: '',
                description: '',
                duration: '',
                language: '',
                genre: '',
                posterUrl: '',
                releaseDate: '',
                status: 'NOW_SHOWING',
                certification: 'U',
            });
            loadMovies();
            loadTheatres(); // Added as per instruction
            loadScreens(); // Added as per instruction
        } catch (error) {
            const action = editingMovieId ? 'updating' : 'adding';
            setMessage(`Error ${action} movie: ` + (error.response?.data?.message || error.message));
        }
    };

    const handleMovieEdit = (movie) => {
        setEditingMovieId(movie.id);
        setMovieForm({
            title: movie.title,
            description: movie.description || '',
            duration: movie.duration,
            language: movie.language || '',
            genre: movie.genre || '',
            posterUrl: movie.posterUrl || '',
            releaseDate: movie.releaseDate || '',
            status: movie.status || 'NOW_SHOWING',
            certification: movie.certification || 'U',
        });
        // Scroll to top of the page to show the form
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCancelEdit = () => {
        setEditingMovieId(null);
        setMovieForm({
            title: '',
            description: '',
            duration: '',
            language: '',
            genre: '',
            posterUrl: '',
            releaseDate: '',
            status: 'NOW_SHOWING',
            certification: 'U',
        });
    };

    const handleMovieDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this movie?')) {
            try {
                await movieService.deleteMovie(id);
                setMessage('Movie deleted successfully!');
                loadMovies();
            } catch (error) {
                setMessage('Error deleting movie: ' + (error.response?.data?.message || error.message));
            }
        }
    };

    const handleTheatreSubmit = async (e) => {
        e.preventDefault();
        try {
            await theatreService.createTheatre(theatreForm);
            setMessage('Theatre added successfully!');
            setTheatreForm({ name: '', city: '', address: '' });
            loadTheatres();
        } catch (error) {
            setMessage('Error adding theatre: ' + (error.response?.data?.message || error.message));
        }
    };

    const handleTheatreDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this theatre?')) {
            try {
                await theatreService.deleteTheatre(id);
                setMessage('Theatre deleted successfully!');
                loadTheatres();
            } catch (error) {
                setMessage('Error deleting theatre: ' + (error.response?.data?.message || error.message));
            }
        }
    };

    const handleScreenSubmit = async (e) => {
        e.preventDefault();
        try {
            console.log('Creating screen with data:', {
                theatreId: parseInt(screenForm.theatreId),
                screenNumber: parseInt(screenForm.screenNumber),
                totalSeats: parseInt(screenForm.totalSeats),
            });

            // Calculate totalSeats from rows and seatsPerRow to ensure it's never empty
            const calculatedTotalSeats = parseInt(screenForm.rows) * parseInt(screenForm.seatsPerRow);

            const screen = await theatreService.createScreen({
                theatreId: parseInt(screenForm.theatreId),
                screenNumber: parseInt(screenForm.screenNumber),
                totalSeats: calculatedTotalSeats,
                rows: parseInt(screenForm.rows),
                seatsPerRow: parseInt(screenForm.seatsPerRow),
            });



            setMessage('Screen and seats added successfully!');
            setScreenForm({
                theatreId: '',
                screenNumber: '',
                totalSeats: 150,
                rows: 10,
                seatsPerRow: 15,
            });
            // Reload screens to show the new one
            loadScreens();
        } catch (error) {
            console.error('Full error object:', error);
            console.error('Error response:', error.response);
            console.error('Error response data:', error.response?.data);

            let errorMsg = 'Unknown error';
            if (error.response?.data) {
                if (typeof error.response.data === 'string') {
                    errorMsg = error.response.data;
                } else if (error.response.data.message) {
                    errorMsg = error.response.data.message;
                } else {
                    errorMsg = JSON.stringify(error.response.data);
                }
            } else if (error.message) {
                errorMsg = error.message;
            }

            setMessage('Error adding screen: ' + errorMsg);
        }
    };

    const handleShowSubmit = async (e) => {
        e.preventDefault();
        try {
            await showService.createShow(showForm);
            setMessage('Show added successfully!');
            setShowForm({
                movieId: '',
                screenId: '',
                showDate: '',
                showTime: '',
                price: '',
            });
            loadShows();
        } catch (error) {
            setMessage('Error adding show: ' + (error.response?.data?.message || error.message));
        }
    };

    const handleShowDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this show?')) {
            try {
                await showService.deleteShow(id);
                setMessage('Show deleted successfully!');
                loadShows();
            } catch (error) {
                setMessage('Error deleting show: ' + (error.response?.data?.message || error.message));
            }
        }
    };

    const handleScreenDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this screen? This will also delete all associated seats.')) {
            try {
                await theatreService.deleteScreen(id);
                setMessage('Screen deleted successfully!');
                loadScreens();
            } catch (error) {
                setMessage('Error deleting screen: ' + (error.response?.data?.message || error.message));
            }
        }
    };

    // Multi-select handlers
    const handleSelectAll = (entityType, items) => {
        const allIds = items.map(item => item.id);
        switch (entityType) {
            case 'movies':
                setSelectedMovies(selectedMovies.length === items.length ? [] : allIds);
                break;
            case 'theatres':
                setSelectedTheatres(selectedTheatres.length === items.length ? [] : allIds);
                break;
            case 'screens':
                setSelectedScreens(selectedScreens.length === items.length ? [] : allIds);
                break;
            case 'shows':
                setSelectedShows(selectedShows.length === items.length ? [] : allIds);
                break;
            default:
                break;
        }
    };

    const handleSelectItem = (entityType, id) => {
        switch (entityType) {
            case 'movies':
                setSelectedMovies(prev =>
                    prev.includes(id) ? prev.filter(itemId => itemId !== id) : [...prev, id]
                );
                break;
            case 'theatres':
                setSelectedTheatres(prev =>
                    prev.includes(id) ? prev.filter(itemId => itemId !== id) : [...prev, id]
                );
                break;
            case 'screens':
                setSelectedScreens(prev =>
                    prev.includes(id) ? prev.filter(itemId => itemId !== id) : [...prev, id]
                );
                break;
            case 'shows':
                setSelectedShows(prev =>
                    prev.includes(id) ? prev.filter(itemId => itemId !== id) : [...prev, id]
                );
                break;
            default:
                break;
        }
    };

    // Bulk delete handlers
    const handleBulkDeleteMovies = async () => {
        if (selectedMovies.length === 0) return;

        if (window.confirm(`Are you sure you want to delete ${selectedMovies.length} movie(s)?`)) {
            try {
                for (const id of selectedMovies) {
                    await movieService.deleteMovie(id);
                }
                setMessage(`${selectedMovies.length} movie(s) deleted successfully!`);
                setSelectedMovies([]);
                loadMovies();
            } catch (error) {
                setMessage('Error deleting movies: ' + (error.response?.data?.message || error.message));
            }
        }
    };

    const handleBulkDeleteTheatres = async () => {
        if (selectedTheatres.length === 0) return;

        if (window.confirm(`Are you sure you want to delete ${selectedTheatres.length} theatre(s)?`)) {
            try {
                for (const id of selectedTheatres) {
                    await theatreService.deleteTheatre(id);
                }
                setMessage(`${selectedTheatres.length} theatre(s) deleted successfully!`);
                setSelectedTheatres([]);
                loadTheatres();
            } catch (error) {
                setMessage('Error deleting theatres: ' + (error.response?.data?.message || error.message));
            }
        }
    };

    const handleBulkDeleteScreens = async () => {
        if (selectedScreens.length === 0) return;

        if (window.confirm(`Are you sure you want to delete ${selectedScreens.length} screen(s)? This will also delete all associated seats.`)) {
            try {
                for (const id of selectedScreens) {
                    await theatreService.deleteScreen(id);
                }
                setMessage(`${selectedScreens.length} screen(s) deleted successfully!`);
                setSelectedScreens([]);
                loadScreens();
            } catch (error) {
                setMessage('Error deleting screens: ' + (error.response?.data?.message || error.message));
            }
        }
    };

    const handleBulkDeleteShows = async () => {
        if (selectedShows.length === 0) return;

        if (window.confirm(`Are you sure you want to delete ${selectedShows.length} show(s)?`)) {
            try {
                for (const id of selectedShows) {
                    await showService.deleteShow(id);
                }
                setMessage(`${selectedShows.length} show(s) deleted successfully!`);
                setSelectedShows([]);
                loadShows();
            } catch (error) {
                setMessage('Error deleting shows: ' + (error.response?.data?.message || error.message));
            }
        }
    };

    return (
        <Container fluid className="mt-4">
            <h2 className="mb-4" style={{ color: 'var(--bms-red)' }}>
                Admin Dashboard
            </h2>

            {message && <Alert variant="info" onClose={() => setMessage('')} dismissible>{message}</Alert>}

            <Tab.Container activeKey={activeTab} onSelect={(k) => setActiveTab(k)}>
                <Row>
                    <Col md={3}>
                        <Nav variant="pills" className="flex-column">
                            <Nav.Item>
                                <Nav.Link eventKey="movies">Manage Movies</Nav.Link>
                            </Nav.Item>
                            <Nav.Item>
                                <Nav.Link eventKey="theatres">Manage Theatres</Nav.Link>
                            </Nav.Item>
                            <Nav.Item>
                                <Nav.Link eventKey="screens">Manage Screens</Nav.Link>
                            </Nav.Item>
                            <Nav.Item>
                                <Nav.Link eventKey="shows">Manage Shows</Nav.Link>
                            </Nav.Item>
                        </Nav>
                    </Col>

                    <Col md={9}>
                        <Tab.Content>
                            {/* Movies Tab */}
                            <Tab.Pane eventKey="movies">
                                <h4>{editingMovieId ? 'Edit Movie' : 'Add New Movie'}</h4>
                                <Form onSubmit={handleMovieSubmit} className="mb-4">
                                    <Row>
                                        <Col md={6}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Title</Form.Label>
                                                <Form.Control
                                                    type="text"
                                                    value={movieForm.title}
                                                    onChange={(e) => setMovieForm({ ...movieForm, title: e.target.value })}
                                                    required
                                                />
                                            </Form.Group>
                                        </Col>
                                        <Col md={6}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Duration (minutes)</Form.Label>
                                                <Form.Control
                                                    type="number"
                                                    value={movieForm.duration}
                                                    onChange={(e) => setMovieForm({ ...movieForm, duration: e.target.value })}
                                                    required
                                                />
                                            </Form.Group>
                                        </Col>
                                    </Row>

                                    <Form.Group className="mb-3">
                                        <Form.Label>Description</Form.Label>
                                        <Form.Control
                                            as="textarea"
                                            rows={2}
                                            value={movieForm.description}
                                            onChange={(e) => setMovieForm({ ...movieForm, description: e.target.value })}
                                        />
                                    </Form.Group>

                                    <Row>
                                        <Col md={3}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Language</Form.Label>
                                                <Form.Control
                                                    type="text"
                                                    value={movieForm.language}
                                                    onChange={(e) => setMovieForm({ ...movieForm, language: e.target.value })}
                                                />
                                            </Form.Group>
                                        </Col>
                                        <Col md={3}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Genre</Form.Label>
                                                <Form.Control
                                                    type="text"
                                                    value={movieForm.genre}
                                                    onChange={(e) => setMovieForm({ ...movieForm, genre: e.target.value })}
                                                />
                                            </Form.Group>
                                        </Col>
                                        <Col md={3}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Certification</Form.Label>
                                                <Form.Select
                                                    value={movieForm.certification}
                                                    onChange={(e) => setMovieForm({ ...movieForm, certification: e.target.value })}
                                                >
                                                    <option value="U">U</option>
                                                    <option value="UA">UA</option>
                                                    <option value="A">A</option>
                                                </Form.Select>
                                            </Form.Group>
                                        </Col>
                                        <Col md={3}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Status</Form.Label>
                                                <Form.Select
                                                    value={movieForm.status}
                                                    onChange={(e) => setMovieForm({ ...movieForm, status: e.target.value })}
                                                >
                                                    <option value="NOW_SHOWING">Now Showing</option>
                                                    <option value="UPCOMING">Upcoming</option>
                                                </Form.Select>
                                            </Form.Group>
                                        </Col>
                                    </Row>

                                    <Row>
                                        <Col md={8}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Poster URL</Form.Label>
                                                <Form.Control
                                                    type="text"
                                                    value={movieForm.posterUrl}
                                                    onChange={(e) => setMovieForm({ ...movieForm, posterUrl: e.target.value })}
                                                />
                                            </Form.Group>
                                        </Col>
                                        <Col md={4}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Release Date</Form.Label>
                                                <Form.Control
                                                    type="date"
                                                    value={movieForm.releaseDate}
                                                    onChange={(e) => setMovieForm({ ...movieForm, releaseDate: e.target.value })}
                                                    required
                                                />
                                            </Form.Group>
                                        </Col>
                                    </Row>

                                    <Button type="submit" className="btn-bms">
                                        {editingMovieId ? 'Update Movie' : 'Add Movie'}
                                    </Button>
                                    {editingMovieId && (
                                        <Button
                                            variant="secondary"
                                            className="ms-2"
                                            onClick={handleCancelEdit}
                                        >
                                            Cancel
                                        </Button>
                                    )}
                                </Form>

                                <hr />

                                <h4 className="mt-4">All Movies ({movies.length})</h4>
                                {selectedMovies.length > 0 && (
                                    <Button
                                        variant="danger"
                                        className="mb-3"
                                        onClick={handleBulkDeleteMovies}
                                    >
                                        Delete Selected ({selectedMovies.length})
                                    </Button>
                                )}
                                <Table striped bordered hover responsive>
                                    <thead>
                                        <tr>
                                            <th>
                                                <Form.Check
                                                    type="checkbox"
                                                    checked={selectedMovies.length === movies.length && movies.length > 0}
                                                    onChange={() => handleSelectAll('movies', movies)}
                                                />
                                            </th>
                                            <th>ID</th>
                                            <th>Title</th>
                                            <th>Language</th>
                                            <th>Genre</th>
                                            <th>Duration</th>
                                            <th>Status</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {movies.length === 0 ? (
                                            <tr>
                                                <td colSpan="8" className="text-center">No movies found</td>
                                            </tr>
                                        ) : (
                                            movies.map((movie) => (
                                                <tr key={movie.id} style={{ backgroundColor: selectedMovies.includes(movie.id) ? '#e3f2fd' : 'transparent' }}>
                                                    <td>
                                                        <Form.Check
                                                            type="checkbox"
                                                            checked={selectedMovies.includes(movie.id)}
                                                            onChange={() => handleSelectItem('movies', movie.id)}
                                                        />
                                                    </td>
                                                    <td>{movie.id}</td>
                                                    <td>{movie.title}</td>
                                                    <td>{movie.language}</td>
                                                    <td>{movie.genre}</td>
                                                    <td>{movie.duration} min</td>
                                                    <td>
                                                        <Badge bg={movie.status === 'NOW_SHOWING' ? 'success' : 'secondary'}>
                                                            {movie.status}
                                                        </Badge>
                                                    </td>
                                                    <td>
                                                        <Button
                                                            variant="primary"
                                                            size="sm"
                                                            onClick={() => handleMovieEdit(movie)}
                                                            className="me-2"
                                                        >
                                                            Edit
                                                        </Button>
                                                        <Button
                                                            variant="danger"
                                                            size="sm"
                                                            onClick={() => handleMovieDelete(movie.id)}
                                                        >
                                                            Delete
                                                        </Button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </Table>
                            </Tab.Pane>

                            {/* Theatres Tab */}
                            <Tab.Pane eventKey="theatres">
                                <h4>Add New Theatre</h4>
                                <Form onSubmit={handleTheatreSubmit} className="mb-4">
                                    <Form.Group className="mb-3">
                                        <Form.Label>Theatre Name</Form.Label>
                                        <Form.Control
                                            type="text"
                                            value={theatreForm.name}
                                            onChange={(e) => setTheatreForm({ ...theatreForm, name: e.target.value })}
                                            required
                                        />
                                    </Form.Group>

                                    <Form.Group className="mb-3">
                                        <Form.Label>City</Form.Label>
                                        <Form.Control
                                            type="text"
                                            value={theatreForm.city}
                                            onChange={(e) => setTheatreForm({ ...theatreForm, city: e.target.value })}
                                            required
                                        />
                                    </Form.Group>

                                    <Form.Group className="mb-3">
                                        <Form.Label>Address</Form.Label>
                                        <Form.Control
                                            as="textarea"
                                            rows={2}
                                            value={theatreForm.address}
                                            onChange={(e) => setTheatreForm({ ...theatreForm, address: e.target.value })}
                                        />
                                    </Form.Group>

                                    <Button type="submit" className="btn-bms">Add Theatre</Button>
                                </Form>

                                <hr />

                                <h4 className="mt-4">All Theatres ({theatres.length})</h4>
                                {selectedTheatres.length > 0 && (
                                    <Button
                                        variant="danger"
                                        className="mb-3"
                                        onClick={handleBulkDeleteTheatres}
                                    >
                                        Delete Selected ({selectedTheatres.length})
                                    </Button>
                                )}
                                <Table striped bordered hover responsive>
                                    <thead>
                                        <tr>
                                            <th>
                                                <Form.Check
                                                    type="checkbox"
                                                    checked={selectedTheatres.length === theatres.length && theatres.length > 0}
                                                    onChange={() => handleSelectAll('theatres', theatres)}
                                                />
                                            </th>
                                            <th>ID</th>
                                            <th>Name</th>
                                            <th>City</th>
                                            <th>Address</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {theatres.length === 0 ? (
                                            <tr>
                                                <td colSpan="6" className="text-center">No theatres found</td>
                                            </tr>
                                        ) : (
                                            theatres.map((theatre) => (
                                                <tr key={theatre.id} style={{ backgroundColor: selectedTheatres.includes(theatre.id) ? '#e3f2fd' : 'transparent' }}>
                                                    <td>
                                                        <Form.Check
                                                            type="checkbox"
                                                            checked={selectedTheatres.includes(theatre.id)}
                                                            onChange={() => handleSelectItem('theatres', theatre.id)}
                                                        />
                                                    </td>
                                                    <td>{theatre.id}</td>
                                                    <td>{theatre.name}</td>
                                                    <td>{theatre.city}</td>
                                                    <td>{theatre.address}</td>
                                                    <td>
                                                        <Button
                                                            variant="danger"
                                                            size="sm"
                                                            onClick={() => handleTheatreDelete(theatre.id)}
                                                        >
                                                            Delete
                                                        </Button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </Table>
                            </Tab.Pane>

                            {/* Screens Tab */}
                            <Tab.Pane eventKey="screens">
                                <h4>Add New Screen</h4>
                                <Form onSubmit={handleScreenSubmit} className="mb-4">
                                    <Form.Group className="mb-3">
                                        <Form.Label>Theatre ID</Form.Label>
                                        <Form.Control
                                            type="number"
                                            value={screenForm.theatreId}
                                            onChange={(e) => setScreenForm({ ...screenForm, theatreId: e.target.value })}
                                            required
                                        />
                                        <Form.Text>Check Theatres tab for IDs</Form.Text>
                                    </Form.Group>

                                    <Row>
                                        <Col md={4}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Screen Number</Form.Label>
                                                <Form.Control
                                                    type="number"
                                                    value={screenForm.screenNumber}
                                                    onChange={(e) => setScreenForm({ ...screenForm, screenNumber: e.target.value })}
                                                    required
                                                />
                                            </Form.Group>
                                        </Col>
                                        <Col md={4}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Number of Rows</Form.Label>
                                                <Form.Control
                                                    type="number"
                                                    value={screenForm.rows}
                                                    onChange={(e) => {
                                                        const rows = e.target.value;
                                                        const seatsPerRow = screenForm.seatsPerRow;
                                                        setScreenForm({
                                                            ...screenForm,
                                                            rows: rows,
                                                            totalSeats: rows * seatsPerRow
                                                        });
                                                    }}
                                                    required
                                                    min="1"
                                                    max="20"
                                                />
                                            </Form.Group>
                                        </Col>
                                        <Col md={4}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Seats Per Row</Form.Label>
                                                <Form.Control
                                                    type="number"
                                                    value={screenForm.seatsPerRow}
                                                    onChange={(e) => {
                                                        const seatsPerRow = e.target.value;
                                                        const rows = screenForm.rows;
                                                        setScreenForm({
                                                            ...screenForm,
                                                            seatsPerRow: seatsPerRow,
                                                            totalSeats: rows * seatsPerRow
                                                        });
                                                    }}
                                                    required
                                                    min="1"
                                                    max="30"
                                                />
                                            </Form.Group>
                                        </Col>
                                    </Row>

                                    <Form.Group className="mb-3">
                                        <Form.Label>Total Seats (Auto-calculated)</Form.Label>
                                        <Form.Control
                                            type="number"
                                            value={screenForm.totalSeats || (screenForm.rows && screenForm.seatsPerRow ? screenForm.rows * screenForm.seatsPerRow : 150)}
                                            readOnly
                                            style={{ backgroundColor: '#f0f0f0' }}
                                        />
                                    </Form.Group>

                                    <Button type="submit" className="btn-bms">Add Screen & Create Seats</Button>
                                </Form>

                                <hr />

                                <h4 className="mt-4">All Screens ({screens.length})</h4>
                                {selectedScreens.length > 0 && (
                                    <Button
                                        variant="danger"
                                        className="mb-3"
                                        onClick={handleBulkDeleteScreens}
                                    >
                                        Delete Selected ({selectedScreens.length})
                                    </Button>
                                )}
                                <Table striped bordered hover responsive>
                                    <thead>
                                        <tr>
                                            <th>
                                                <Form.Check
                                                    type="checkbox"
                                                    checked={selectedScreens.length === screens.length && screens.length > 0}
                                                    onChange={() => handleSelectAll('screens', screens)}
                                                />
                                            </th>
                                            <th>ID</th>
                                            <th>Theatre</th>
                                            <th>City</th>
                                            <th>Screen #</th>
                                            <th>Total Seats</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {screens.length === 0 ? (
                                            <tr>
                                                <td colSpan="7" className="text-center">No screens found</td>
                                            </tr>
                                        ) : (
                                            screens.map((screen) => (
                                                <tr key={screen.id} style={{ backgroundColor: selectedScreens.includes(screen.id) ? '#e3f2fd' : 'transparent' }}>
                                                    <td>
                                                        <Form.Check
                                                            type="checkbox"
                                                            checked={selectedScreens.includes(screen.id)}
                                                            onChange={() => handleSelectItem('screens', screen.id)}
                                                        />
                                                    </td>
                                                    <td>{screen.id}</td>
                                                    <td>{screen.theatreName}</td>
                                                    <td>{screen.theatreCity}</td>
                                                    <td>{screen.screenNumber}</td>
                                                    <td>{screen.totalSeats}</td>
                                                    <td>
                                                        <Button
                                                            variant="danger"
                                                            size="sm"
                                                            onClick={() => handleScreenDelete(screen.id)}
                                                        >
                                                            Delete
                                                        </Button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </Table>
                            </Tab.Pane>

                            {/* Shows Tab */}
                            <Tab.Pane eventKey="shows">
                                <h4>Add New Show</h4>
                                <Form onSubmit={handleShowSubmit} className="mb-4">
                                    <Row>
                                        <Col md={6}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Movie ID</Form.Label>
                                                <Form.Control
                                                    type="number"
                                                    value={showForm.movieId}
                                                    onChange={(e) => setShowForm({ ...showForm, movieId: e.target.value })}
                                                    required
                                                />
                                                <Form.Text>Check Movies tab for IDs</Form.Text>
                                            </Form.Group>
                                        </Col>
                                        <Col md={6}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Screen ID</Form.Label>
                                                <Form.Control
                                                    type="number"
                                                    value={showForm.screenId}
                                                    onChange={(e) => setShowForm({ ...showForm, screenId: e.target.value })}
                                                    required
                                                />
                                                <Form.Text>Check Screens tab or database for IDs</Form.Text>
                                            </Form.Group>
                                        </Col>
                                    </Row>

                                    <Row>
                                        <Col md={4}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Show Date</Form.Label>
                                                <Form.Control
                                                    type="date"
                                                    value={showForm.showDate}
                                                    onChange={(e) => setShowForm({ ...showForm, showDate: e.target.value })}
                                                    required
                                                />
                                            </Form.Group>
                                        </Col>
                                        <Col md={4}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Show Time</Form.Label>
                                                <Form.Control
                                                    type="time"
                                                    value={showForm.showTime}
                                                    onChange={(e) => setShowForm({ ...showForm, showTime: e.target.value })}
                                                    required
                                                />
                                            </Form.Group>
                                        </Col>
                                        <Col md={4}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Price (₹)</Form.Label>
                                                <Form.Control
                                                    type="number"
                                                    step="0.01"
                                                    value={showForm.price}
                                                    onChange={(e) => setShowForm({ ...showForm, price: e.target.value })}
                                                    required
                                                />
                                            </Form.Group>
                                        </Col>
                                    </Row>

                                    <Button type="submit" className="btn-bms">Add Show</Button>
                                </Form>

                                <hr />

                                <h4 className="mt-4">All Shows ({shows.length})</h4>
                                {selectedShows.length > 0 && (
                                    <Button
                                        variant="danger"
                                        className="mb-3"
                                        onClick={handleBulkDeleteShows}
                                    >
                                        Delete Selected ({selectedShows.length})
                                    </Button>
                                )}
                                <Table striped bordered hover responsive>
                                    <thead>
                                        <tr>
                                            <th>
                                                <Form.Check
                                                    type="checkbox"
                                                    checked={selectedShows.length === shows.length && shows.length > 0}
                                                    onChange={() => handleSelectAll('shows', shows)}
                                                />
                                            </th>
                                            <th>ID</th>
                                            <th>Movie</th>
                                            <th>Date</th>
                                            <th>Time</th>
                                            <th>Price</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {shows.length === 0 ? (
                                            <tr>
                                                <td colSpan="7" className="text-center">No shows found</td>
                                            </tr>
                                        ) : (
                                            shows.map((show) => (
                                                <tr key={show.id} style={{ backgroundColor: selectedShows.includes(show.id) ? '#e3f2fd' : 'transparent' }}>
                                                    <td>
                                                        <Form.Check
                                                            type="checkbox"
                                                            checked={selectedShows.includes(show.id)}
                                                            onChange={() => handleSelectItem('shows', show.id)}
                                                        />
                                                    </td>
                                                    <td>{show.id}</td>
                                                    <td>{show.movieTitle || `Movie ID: ${show.movieId}`}</td>
                                                    <td>{show.showDate}</td>
                                                    <td>{show.showTime}</td>
                                                    <td>₹{show.price}</td>
                                                    <td>
                                                        <Button
                                                            variant="danger"
                                                            size="sm"
                                                            onClick={() => handleShowDelete(show.id)}
                                                        >
                                                            Delete
                                                        </Button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </Table>
                            </Tab.Pane>
                        </Tab.Content>
                    </Col>
                </Row>
            </Tab.Container>
        </Container>
    );
};

export default AdminDashboard;
