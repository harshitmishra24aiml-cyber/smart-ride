
import "./PassengerView.css";
import autoInterior from "./assets/auto-interior.png";

export default function PassengerView({
  advertisement,
  visible = false
}) {
  return (
    <div className="passenger-section">

      <div className="passenger-heading">
        <div>
          <h2>🛺 Passenger Experience</h2>
          <p>Realistic in-auto advertising simulation</p>
        </div>

        <span className={visible ? "live-badge" : "waiting-badge"}>
          {visible ? "● AD LIVE" : "● WAITING"}
        </span>
      </div>

      <div className="real-auto-scene">

        <img
          src={autoInterior}
          className="auto-background"
          alt="Inside an Indian auto-rickshaw"
        />

        <div className="physical-ad-screen">

          {visible && advertisement?.image ? (
            <div className="physical-ad-content">

              <img
                src={advertisement.image}
                alt="Merchant advertisement"
              />

              <div className="physical-ad-caption">
                <strong>{advertisement.title}</strong>
                <span>{advertisement.discount}</span>
              </div>

            </div>
          ) : (
            <div className="physical-screen-idle">
              <span>SMART RIDE</span>
              <h3>Your Ad Here</h3>
              <p>Location-based advertising</p>
            </div>
          )}

        </div>

        <div className="screen-mount-label">
          SMART RIDE DIGITAL DISPLAY
        </div>

      </div>

      <div className="passenger-info">
        <div>
          <strong>Display Status</strong>
          <p>{visible ? "Advertisement displayed" : "Waiting for geofence"}</p>
        </div>

        <div>
          <strong>Advertising Mode</strong>
          <p>In-auto digital display</p>
        </div>
      </div>

    </div>
  );
}
