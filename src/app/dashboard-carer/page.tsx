"use client";
import FormSheet from "../components/FormSheet";
import shared from "../dashboard/page.module.css";
import DemoPlan, {CareHeader} from "../components/DemoPlan";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";

// Mock data for demonstration
const MOCK_CLIENTS = [
  {
    id: "client-1",
    name: "Ellen Johnson",
    age: 78,
    careType: "Daily visits",
    nextVisit: "Tomorrow, 10:00 AM",
    address: "24 Maple Street, Greenview",
    image: "https://randomuser.me/api/portraits/women/65.jpg",
  },
];

// Updated interface to match client structure
interface Client {
  id: string;
  name: string;
  age: number;
  careType: string;
  nextVisit: string;
  address: string;
  image: string;
}

interface Request {
  id: string;
  name: string;
  age: number;
  careNeeds: string;
  frequency: string;
  startDate: string;
  image: string;
}

const MOCK_REQUESTS: Request[] = [
  {
    id: "req-1",
    name: "Robert Williams",
    age: 82,
    careNeeds: "Mobility assistance, medication reminders",
    frequency: "3 times per week",
    startDate: "Next Monday",
    image: "https://randomuser.me/api/portraits/men/76.jpg",
  },
  {
    id: "req-2",
    name: "Patricia Davis",
    age: 75,
    careNeeds: "Companionship, light housekeeping",
    frequency: "Twice weekly",
    startDate: "Next Wednesday",
    image: "https://randomuser.me/api/portraits/women/67.jpg",
  },
];

const WEEKDAY_SLOTS = [
  { id: "mon-am", day: "Monday", time: "Morning (8am-12pm)", available: true },
  {
    id: "mon-pm",
    day: "Monday",
    time: "Afternoon (1pm-5pm)",
    available: false,
  },
  { id: "tue-am", day: "Tuesday", time: "Morning (8am-12pm)", available: true },
  {
    id: "tue-pm",
    day: "Tuesday",
    time: "Afternoon (1pm-5pm)",
    available: true,
  },
  {
    id: "wed-am",
    day: "Wednesday",
    time: "Morning (8am-12pm)",
    available: true,
  },
  {
    id: "wed-pm",
    day: "Wednesday",
    time: "Afternoon (1pm-5pm)",
    available: false,
  },
  {
    id: "thu-am",
    day: "Thursday",
    time: "Morning (8am-12pm)",
    available: false,
  },
  {
    id: "thu-pm",
    day: "Thursday",
    time: "Afternoon (1pm-5pm)",
    available: true,
  },
  { id: "fri-am", day: "Friday", time: "Morning (8am-12pm)", available: true },
  { id: "fri-pm", day: "Friday", time: "Afternoon (1pm-5pm)", available: true },
];

const AVAILABILITY_SLOTS = [
  ...WEEKDAY_SLOTS,
  ...["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].flatMap((day, i) =>
    (i < 5 ? ["Evening"] : ["Morning", "Afternoon", "Evening"]).map(time => ({
      id: day + time, day, time, available: false
    }))
  )
];

function loadAvailability() {
  const saved = sessionStorage.getItem("nurtura.slots");
  if (saved) return JSON.parse(saved) as typeof AVAILABILITY_SLOTS;
  const choices: string[] = JSON.parse(sessionStorage.getItem("nurtura.preferences") || "[]");
  if (!choices.length) return AVAILABILITY_SLOTS;
  return AVAILABILITY_SLOTS.map(slot => {
    const group = ["Saturday", "Sunday"].includes(slot.day) ? "weekend" : "weekday";
    return { ...slot, available: choices.includes(group + "-" + slot.time.split(" ")[0].toLowerCase() + "s") };
  });
}

// Modal Component
const Modal = ({
  isOpen,
  onClose,
  title,
  children,
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) => {
  if (!isOpen) return null;
  return <FormSheet title={title} onClose={onClose}>
    <div className={styles.modalBody}>{children}</div>
  </FormSheet>;
};

export default function CarerDashboardPage() {
  const router = useRouter();
  const [activeClients, setActiveClients] = useState<Client[]>(MOCK_CLIENTS);
  const [pendingRequests, setPendingRequests] =
    useState<Request[]>(MOCK_REQUESTS);
  const [availability, setAvailability] = useState(AVAILABILITY_SLOTS);
  const [expandedRequest, setExpandedRequest] = useState<string | null>(null);

  const [detail, setDetail] = useState("");
  useEffect(() => {
    setAvailability(loadAvailability());
    const saved = sessionStorage.getItem("nurtura.clients");
    if (saved) {
      const { clients, requests } = JSON.parse(saved);
      setActiveClients(clients);
      setPendingRequests(requests);
    }
  }, []);

  // Modal states
  const [activeModal, setActiveModal] = useState<
    "clients" | "requests" | "availability" | null
  >(null);

  // Handle logout
  const handleLogout = () => {
    router.push("/");
  };

  // Handle request action (approve/reject)
  const handleRequestAction = (
    requestId: string,
    action: "approve" | "reject"
  ) => {
    let clients = activeClients;
    if (action === "approve") {
      // Add as client and remove from requests
      const approvedRequest = pendingRequests.find(
        (req) => req.id === requestId
      );
      if (approvedRequest) {
        const newClient: Client = {
          id: approvedRequest.id,
          name: approvedRequest.name,
          age: approvedRequest.age,
          image: approvedRequest.image,
          careType: `${approvedRequest.frequency} - ${approvedRequest.careNeeds}`,
          nextVisit: "Next Monday, 10:00 AM",
          address: "15 Oak Lane, Riverdale",
        };
        clients = [...clients, newClient];
        setActiveClients(clients);
      }
    }
    // Remove from pending requests in both cases
    const requests = pendingRequests.filter(req => req.id !== requestId);
    setPendingRequests(requests);
    sessionStorage.setItem("nurtura.clients", JSON.stringify({ clients, requests }));
  };

  // Toggle availability slot
  const toggleAvailability = (slotId: string) => {
    setAvailability(
      availability.map((slot) =>
        slot.id === slotId ? { ...slot, available: !slot.available } : slot
      )
    );
  };

  // Toggle expanded request
  const toggleRequest = (requestId: string) => {
    setExpandedRequest(expandedRequest === requestId ? null : requestId);
  };

  // Close modal handler
  const closeModal = () => {
    setAvailability(loadAvailability());
    setDetail("");
    setActiveModal(null);
    setExpandedRequest(null);
  };

  // Render clients modal content
  const renderClientsModal = () => (
    <>
      {activeClients.length === 0 ? (
        <p className={styles.emptyState}>
          You don&apos;t have any active clients yet.
        </p>
      ) : (
        activeClients.map((client) => (
          <div key={client.id} className={styles.clientCard}>
            <div className={styles.clientHeader}>
              <div className={styles.clientProfile}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={client.image}
                  alt={client.name}
                  className={styles.clientImage}
                />
                <div>
                  <h4 className={styles.clientName}>{client.name}</h4>
                  <p className={styles.clientAge}>{client.age} years old</p>
                </div>
              </div>
              <div className={styles.clientCareType}>{client.careType}</div>
            </div>

            <div className={styles.clientDetails}>
              <div className={styles.clientDetail}>
                <span className={styles.detailLabel}>Next Visit:</span>
                <span className={styles.detailValue}>{client.nextVisit}</span>
              </div>
              <div className={styles.clientDetail}>
                <span className={styles.detailLabel}>Address:</span>
                <span className={styles.detailValue}>{client.address}</span>
              </div>
            </div>

            <div className={styles.clientActions}>
              <button className={styles.actionButton} onClick={() => setDetail("plan-" + client.id)}>View Care Plan</button>
              <button
                onClick={() => setDetail("contact-" + client.id)} className={`${styles.actionButton} ${styles.secondaryButton}`}
              >
                Contact Family
              </button>
            </div>
            {detail === "plan-" + client.id && <DemoPlan carer />}
            {detail === "contact-" + client.id && <p>Demo family contact · {client.id}@example.invalid. Messaging is disabled.</p>}
          </div>
        ))
      )}
    </>
  );

  // Render requests modal content
  const renderRequestsModal = () => (
    <>
      {pendingRequests.length === 0 ? (
        <p className={styles.emptyState}>
          You don&apos;t have any pending requests at the moment.
        </p>
      ) : (
        pendingRequests.map((request) => (
          <div key={request.id} className={styles.requestCard}>
            <div
              className={styles.requestHeader}
              onClick={() => toggleRequest(request.id)}
            >
              <div className={styles.clientProfile}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={request.image}
                  alt={request.name}
                  className={styles.clientImage}
                />
                <div>
                  <h4 className={styles.clientName}>{request.name}</h4>
                  <p className={styles.clientAge}>{request.age} years old</p>
                </div>
              </div>
              <div
                className={`${styles.expandIcon} ${
                  expandedRequest === request.id ? styles.expanded : ""
                }`}
              >
                ▼
              </div>
            </div>

            {expandedRequest === request.id && (
              <>
                <div className={styles.requestDetails}>
                  <div className={styles.clientDetail}>
                    <span className={styles.detailLabel}>Care Needs:</span>
                    <span className={styles.detailValue}>
                      {request.careNeeds}
                    </span>
                  </div>
                  <div className={styles.clientDetail}>
                    <span className={styles.detailLabel}>Frequency:</span>
                    <span className={styles.detailValue}>
                      {request.frequency}
                    </span>
                  </div>
                  <div className={styles.clientDetail}>
                    <span className={styles.detailLabel}>Start Date:</span>
                    <span className={styles.detailValue}>
                      {request.startDate}
                    </span>
                  </div>
                </div>

                <div className={styles.requestActions}>
                  <button
                    className={`${styles.actionButton} ${styles.approveButton}`}
                    onClick={() => handleRequestAction(request.id, "approve")}
                  >
                    Approve Request
                  </button>
                  <button
                    className={`${styles.actionButton} ${styles.rejectButton}`}
                    onClick={() => handleRequestAction(request.id, "reject")}
                  >
                    Decline
                  </button>
                </div>
              </>
            )}
          </div>
        ))
      )}
    </>
  );

  // Render availability modal content
  const renderAvailabilityModal = () => (
    <>
      <p className={styles.availabilityInstructions}>
        Click on a time slot to toggle its availability status.
      </p>

      <div className={styles.availabilityGrid}>
        {availability.map((slot) => (
          <button aria-pressed={slot.available}
            key={slot.id}
            className={`${styles.availabilitySlot} ${
              slot.available ? styles.available : styles.unavailable
            }`}
            onClick={() => toggleAvailability(slot.id)}
          >
            <span className={styles.slotDay}>{slot.day}</span>
            <span className={styles.slotTime}>{slot.time}</span>
            <span className={styles.slotStatus}>
              {slot.available ? "Available" : "Unavailable"}
            </span>
          </button>
        ))}
      </div>

      <button className={`${styles.actionButton} ${styles.saveButton}`} onClick={() => {
        sessionStorage.setItem("nurtura.slots", JSON.stringify(availability));
        closeModal();
      }}>
        Save Availability
      </button>
    </>
  );

  return (
    <div className={styles.container}>
      <CareHeader carer/>
      <section className={shared.banner}>
        <small>Carer dashboard</small>
        <h1>Visit planner</h1>
        <p>Check off tasks to update the family’s plan.</p>
        </section><div className={shared.tools}><button onClick={()=>setActiveModal("availability")}>Availability</button>
        <button onClick={handleLogout}>Exit demo</button></div>
      <p className={shared.note}>Demo · Use fictional details. Updates stay in this tab.</p>
      <DemoPlan carer />
      <div className={styles.cardsGrid}>
        <button
          className={`${styles.dashboardCard} ${styles.clickableCard}`}
          onClick={() => setActiveModal("clients")}
        >
          <span className={styles.cardTitle}>Active Clients</span>
          <span className={styles.statNumber}>{activeClients.length}</span>
          <span className={styles.statLabel}>Current clients</span>
        </button>

        <button
          className={`${styles.dashboardCard} ${styles.clickableCard}`}
          onClick={() => setActiveModal("requests")}
        >
          <span className={styles.cardTitle}>Pending Requests</span>
          <span className={styles.statNumber}>{pendingRequests.length}</span>
          <span className={styles.statLabel}>Families interested</span>
        </button>

        <button
          className={`${styles.dashboardCard} ${styles.clickableCard}`}
          onClick={() => setActiveModal("availability")}
        >
          <span className={styles.cardTitle}>Your Availability</span>
          <span className={styles.statNumber}>
            {availability.filter((slot) => slot.available).length}
          </span>
          <span className={styles.statLabel}>Time slots available</span>
        </button>
      </div>

      {/* Modals */}
      <Modal
        isOpen={activeModal === "clients"}
        onClose={closeModal}
        title="Your Active Clients"
      >
        {renderClientsModal()}
      </Modal>

      <Modal
        isOpen={activeModal === "requests"}
        onClose={closeModal}
        title="Pending Care Requests"
      >
        {renderRequestsModal()}
      </Modal>

      <Modal
        isOpen={activeModal === "availability"}
        onClose={closeModal}
        title="Manage Your Availability"
      >
        {renderAvailabilityModal()}
      </Modal>

      <div className={styles.dashboardCard}>
        <h3 className={styles.cardTitle}>Next Steps</h3>
        <ul className={styles.nextStepsList}>
          <li>Review and respond to care requests</li>
          <li>Update your weekly availability</li>
          <li>Prepare for your upcoming client visits</li>
        </ul>
      </div>
    </div>
  );
}
