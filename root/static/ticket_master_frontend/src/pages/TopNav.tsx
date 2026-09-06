import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import NavDropdown from 'react-bootstrap/NavDropdown';
import { useAccount, useReadContract } from 'wagmi';
import { wagmiContractConfig } from '../contracts/contracts';


function TopNav() {
  const { address } = useAccount();

  const { data: owner } = useReadContract({
    ...wagmiContractConfig,
    functionName: 'owner',
    args: [],
  });
  console.log("owner", owner);

  return (
    <Navbar expand="lg" className="bg-body-tertiary">
      <Container>
        <Navbar.Brand href="/">WWT-TicketMaster</Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            {/* <Nav.Link href="/">Home</Nav.Link> */}
            <Nav.Link href="/events">Events</Nav.Link>
            <Nav.Link href="/createEvent">Create Event</Nav.Link>
            <Nav.Link href="/ticketSearch">Ticket Search</Nav.Link>
            <NavDropdown title="User" id="basic-nav-dropdown">
              <NavDropdown.Item href="/myEvents">My Events</NavDropdown.Item>
              <NavDropdown.Item href="/myTickets">My Tickets</NavDropdown.Item>
            </NavDropdown>
            {owner == address && <Nav.Link href="/admin">Admin</Nav.Link>}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default TopNav;