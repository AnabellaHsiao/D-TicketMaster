import React, { useEffect, useState } from 'react';
import { Form, Button, Container, Alert } from 'react-bootstrap';
import { isAddress } from 'viem';
import { wagmiContractConfig } from '../contracts/contracts';
import { useReadContract, useWaitForTransactionReceipt, useWriteContract } from 'wagmi';

const Admin: React.FC = () => {
    const [ownershipAddress, setOwnershipAddress] = useState('');
    const [treasuryAddress, setTreasuryAddress] = useState('');
    const [adminAddress, setAdminAddress] = useState('');
    const [isPaused, setIsPaused] = useState(false);
    const [validationErrors, setValidationErrors] = useState<{
        ownership?: string;
        treasury?: string;
        admin?: string;
    }>({});
    
    const { data: pause } = useReadContract({
        ...wagmiContractConfig,
        functionName: 'paused',
        args: [],
    });

    useEffect(() => {
        if (pause === undefined) return;
        setIsPaused(pause);
        console.log('pause', pause);
    }, [pause]);

    const {
        data: hash,
        writeContract,
    } = useWriteContract();

    const { isLoading, isSuccess, isError } = useWaitForTransactionReceipt({
        hash,
    });

    const handlePause = () => {
        if (writeContract && isPaused) {
            writeContract({
                ...wagmiContractConfig,
                functionName: 'unpause',
                args: [],
            });
        }
        else if (writeContract && !isPaused) {
            writeContract({
                ...wagmiContractConfig,
                functionName: 'pause',
                args: [],
            });
        }
        setIsPaused(!isPaused);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setValidationErrors({});

        let isValid = true;
        const newErrors: { ownership?: string; treasury?: string; admin?: string } = {};

        if (ownershipAddress && !isAddress(ownershipAddress)) {
            newErrors.ownership = 'Invalid Ethereum address';
            isValid = false;
        }

        if (treasuryAddress && !isAddress(treasuryAddress)) {
            newErrors.treasury = 'Invalid Ethereum address';
            isValid = false;
        }

        if (adminAddress && !isAddress(adminAddress)) {
            newErrors.admin = 'Invalid Ethereum address';
            isValid = false;
        }

        if (!isValid) {
            setValidationErrors(newErrors);
            return;
        }
        console.log('submitting', ownershipAddress, treasuryAddress, adminAddress);

        if (writeContract && !validationErrors.ownership && ownershipAddress) {
            writeContract({
                ...wagmiContractConfig,
                functionName: 'transferOwnership',
                args: [ownershipAddress as `0x${string}`],
                
            });
        }
        if (writeContract && !validationErrors.treasury && treasuryAddress) {
            writeContract({
                ...wagmiContractConfig,
                functionName: 'setTreasuryWallet',
                args: [treasuryAddress as `0x${string}`],
                
            });
        }
        if (writeContract && !validationErrors.admin && adminAddress) {
            writeContract({
                ...wagmiContractConfig,
                functionName: 'setAdminAddress',
                args: [adminAddress as `0x${string}`],
                
            });
        }
    };

    return (
        <Container>
            <h1>Admin Panel</h1>
            {isSuccess && <Alert variant="success">Transaction successful</Alert>}
            {isError && <Alert variant="danger">Transaction failed</Alert>}
            {isLoading && <Alert variant="info">Waiting for transaction to complete</Alert>}
            <Form onSubmit={handleSubmit}>
                <Form.Group controlId="formOwnershipAddress">
                    <Form.Label>Contract Owner</Form.Label>
                    <Form.Control
                        type="text"
                        placeholder="0x"
                        value={ownershipAddress}
                        onChange={(e) => setOwnershipAddress(e.target.value)}
                        isInvalid={!!validationErrors.ownership}
                    />
                    <Form.Control.Feedback type="invalid">
                        {validationErrors.ownership}
                    </Form.Control.Feedback>
                </Form.Group>
                <Form.Group controlId="formTreasuryAddress">
                    <Form.Label>Treasury Address</Form.Label>
                    <Form.Control
                        type="text"
                        placeholder="0x"
                        value={treasuryAddress}
                        onChange={(e) => setTreasuryAddress(e.target.value)}
                        isInvalid={!!validationErrors.treasury}
                    />
                    <Form.Control.Feedback type="invalid">
                        {validationErrors.treasury}
                    </Form.Control.Feedback>
                </Form.Group>
                <Form.Group controlId="formAdminAddress">
                    <Form.Label>Admin Address</Form.Label>
                    <Form.Control
                        type="text"
                        placeholder="0x"
                        value={adminAddress}
                        onChange={(e) => setAdminAddress(e.target.value)}
                        isInvalid={!!validationErrors.admin}
                    />
                    <Form.Control.Feedback type="invalid">
                        {validationErrors.admin}
                    </Form.Control.Feedback>
                </Form.Group>
                <div className="mb-3" />
                <Button variant="primary" type="submit">
                    Submit
                </Button>
            </Form>
            <Button variant={isPaused ? 'danger' : 'success'} onClick={handlePause} className="mt-3">
                {isPaused ? 'Unpause Marketplace' : 'Pause Marketplace'}
            </Button>
        </Container>
    );
};

export default Admin;