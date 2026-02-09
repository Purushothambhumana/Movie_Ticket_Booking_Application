import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import showService from '../../services/showService';
import bookingService from '../../services/bookingService';
import authService from '../../services/authService';

const SeatSelection = () => {
    const { showId } = useParams();
    const navigate = useNavigate();
    const [show, setShow] = useState(null);
    const [seats, setSeats] = useState([]);
    const [selectedSeats, setSelectedSeats] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!authService.isAuthenticated()) {
            navigate('/login');
            return;
        }
        loadShowDetails();
        loadSeats();
    }, [showId]);

    const loadShowDetails = async () => {
        try {
            const data = await showService.getShowById(showId);
            setShow(data);
        } catch (error) {
            console.error('Error loading show details:', error);
        }
    };

    const loadSeats = async () => {
        try {
            const data = await bookingService.getAvailableSeats(showId);
            setSeats(data);
        } catch (error) {
            console.error('Error loading seats:', error);
        }
    };

    const handleSeatClick = (seat) => {
        if (seat.booked) return;

        if (selectedSeats.find(s => s.id === seat.id)) {
            setSelectedSeats(selectedSeats.filter(s => s.id !== seat.id));
        } else {
            setSelectedSeats([...selectedSeats, seat]);
        }
    };

    const handleBooking = async () => {
        if (selectedSeats.length === 0) {
            setError('Please select at least one seat');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const bookingData = {
                showId: parseInt(showId),
                seatIds: selectedSeats.map(s => s.id),
                paymentMethod: 'CARD',
            };

            const response = await bookingService.createBooking(bookingData);
            navigate('/booking-confirmation', { state: { booking: response } });
        } catch (error) {
            setError(error.response?.data?.message || 'Booking failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (!show) {
        return <Container className="mt-5"><p>Loading...</p></Container>;
    }

    // Group seats by row
    const seatsByRow = seats.reduce((acc, seat) => {
        if (!acc[seat.rowNumber]) {
            acc[seat.rowNumber] = [];
        }
        acc[seat.rowNumber].push(seat);
        return acc;
    }, {});

    const totalPrice = selectedSeats.length * parseFloat(show.price);

    return (
        <Container className="mt-4">
            <Row>
                <Col md={8}>
                    <Card>
                        <Card.Body>
                            <h4>{show.movieTitle}</h4>
                            <p className="text-muted">
                                {show.theatreName} | Screen {show.screenNumber} | {' '}
                                {new Date(`2000-01-01T${show.showTime}`).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </p>
                        </Card.Body>
                    </Card>

                    <div className="seat-selection-container mt-4">
                        <div className="screen-label">
                            SCREEN THIS WAY
                        </div>

                        {error && <Alert variant="danger">{error}</Alert>}

                        <div className="seats-grid">
                            {Object.keys(seatsByRow).sort().map((row) => (
                                <div key={row} className="seat-row">
                                    <div className="row-label">{row}</div>
                                    {seatsByRow[row].sort((a, b) => a.seatNumber - b.seatNumber).map((seat) => (
                                        <div
                                            key={seat.id}
                                            className={`seat ${seat.booked ? 'booked' :
                                                    selectedSeats.find(s => s.id === seat.id) ? 'selected' :
                                                        'available'
                                                }`}
                                            onClick={() => handleSeatClick(seat)}
                                            title={`${seat.rowNumber}${seat.seatNumber} - ${seat.seatType}`}
                                        >
                                            {seat.seatNumber}
                                        </div>
                                    ))}
                                </div>
                            ))}
                        </div>

                        <div className="seat-legend">
                            <div className="legend-item">
                                <div className="legend-box available"></div>
                                <span>Available</span>
                            </div>
                            <div className="legend-item">
                                <div className="legend-box selected"></div>
                                <span>Selected</span>
                            </div>
                            <div className="legend-item">
                                <div className="legend-box booked"></div>
                                <span>Booked</span>
                            </div>
                        </div>
                    </div>
                </Col>

                <Col md={4}>
                    <div className="booking-summary">
                        <h4>Booking Summary</h4>

                        <div className="mt-3">
                            <p><strong>Movie:</strong> {show.movieTitle}</p>
                            <p><strong>Theatre:</strong> {show.theatreName}</p>
                            <p><strong>Date:</strong> {new Date(show.showDate).toLocaleDateString()}</p>
                            <p><strong>Time:</strong> {new Date(`2000-01-01T${show.showTime}`).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit'
                            })}</p>
                        </div>

                        <hr />

                        <div className="mt-3">
                            <p><strong>Selected Seats:</strong></p>
                            {selectedSeats.length > 0 ? (
                                <div className="mb-3">
                                    {selectedSeats.map((seat, index) => (
                                        <span key={seat.id} className="badge bg-success me-1">
                                            {seat.rowNumber}{seat.seatNumber}
                                        </span>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-muted">No seats selected</p>
                            )}

                            <p><strong>Number of Seats:</strong> {selectedSeats.length}</p>
                            <p><strong>Price per Seat:</strong> ₹{show.price}</p>
                        </div>

                        <hr />

                        <div className="mt-3">
                            <p className="total-price">Total: ₹{totalPrice.toFixed(2)}</p>
                        </div>

                        <Button
                            className="btn-bms w-100 mt-3"
                            onClick={handleBooking}
                            disabled={selectedSeats.length === 0 || loading}
                        >
                            {loading ? 'Processing...' : 'Proceed to Pay'}
                        </Button>
                    </div>
                </Col>
            </Row>
        </Container>
    );
};

export default SeatSelection;
