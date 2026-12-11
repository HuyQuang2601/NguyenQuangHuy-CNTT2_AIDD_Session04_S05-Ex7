import {useEffect, useState} from 'react';
import {formatDate} from './dateUtils.js';

export default function RoomSchedule() {
  const [rooms, setRooms] = useState([]);
  const [roomId, setRoomId] = useState('');
  const [bookings, setBookings] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/rooms')
      .then((response) => {
        if (!response.ok) throw new Error('Không tải được danh sách phòng');
        return response.json();
      })
      .then((data) => {
        if (active) {
          setRooms(data);
          if (data.length > 0) setRoomId(String(data[0].id));
          setLoadingRooms(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
          setLoadingRooms(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!roomId) {
      setBookings([]);
      return;
    }
    let active = true;
    setBookings([]);
    setLoadingBookings(true);
    setError('');
    fetch(`/api/bookings?roomId=${roomId}`)
      .then((response) => {
        if (!response.ok) throw new Error('Không tải được lịch phòng');
        return response.json();
      })
      .then((data) => {
        if (active) {
          setBookings(data);
          setLoadingBookings(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
          setBookings([]);
          setLoadingBookings(false);
        }
      });
    return () => {
      active = false;
    };
  }, [roomId]);

  if (loadingRooms) {
    return <p className="status-text">Đang tải danh sách phòng...</p>;
  }

  if (rooms.length === 0) {
    return (
      <div className="empty-state">
        <p>Chưa có phòng họp nào.</p>
      </div>
    );
  }

  const selectedRoom = rooms.find((room) => String(room.id) === roomId);

  return (
    <section aria-label="Lịch theo phòng">
      <p className="rooms-subtitle">Chọn phòng để xem ai đặt giờ nào</p>
      <div className="schedule-controls">
        <label>
          Phòng
          <select value={roomId} onChange={(event) => setRoomId(event.target.value)}>
            {rooms.map((room) => (
              <option key={room.id} value={room.id}>
                {room.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      {error ? (
        <p className="error-text">{error}</p>
      ) : loadingBookings ? (
        <p className="status-text">Đang tải lịch phòng...</p>
      ) : bookings.length === 0 ? (
        <div className="empty-state">
          <p>{selectedRoom ? `${selectedRoom.name} chưa có lịch đặt phòng.` : 'Chọn một phòng để xem lịch.'}</p>
        </div>
      ) : (
        <div className="booking-list">
          {bookings.map((booking) => (
            <article key={booking.id} className="booking-card">
              <h2 className="booking-title">{booking.title}</h2>
              <p className="booking-room">Người đặt: {booking.owner}</p>
              <p className="booking-time">
                {formatDate(booking.date)} · {booking.startTime}–{booking.endTime}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
