import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';

export const AdminValidateSchoolPage = () => {
    const [searchParams] = useSearchParams();
    const id = searchParams.get('id');
    const token = searchParams.get('token');
    const [status, setStatus] = useState('loading'); // loading, success, error
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (!id || !token) {
            setStatus('error');
            setMessage('Link inválido (faltan parámetros).');
            return;
        }

        const validateSchool = async () => {
            try {
                const response = await fetch(`http://localhost:3000/api/v1/registrations/${id}/decide`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ status: 'APPROVED', token }),
                });

                if (response.ok) {
                    setStatus('success');
                } else {
                    const data = await response.json();
                    setStatus('error');
                    setMessage(data.message || 'Error al validar la escuela.');
                }
            } catch (error) {
                console.error('Error validating school:', error);
                setStatus('error');
                setMessage('Error de conexión.');
            }
        };

        validateSchool();
    }, [id]);

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '100vh',
            fontFamily: 'Roboto, sans-serif',
            backgroundColor: '#f5f5f5'
        }}>
            <div style={{
                backgroundColor: 'white',
                padding: '40px',
                borderRadius: '8px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
                maxWidth: '500px',
                textAlign: 'center'
            }}>
                {status === 'loading' && (
                    <>
                        <h2 style={{ color: '#1A73E8' }}>Validando Escuela...</h2>
                        <p>Por favor espere mientras procesamos la solicitud.</p>
                    </>
                )}

                {status === 'success' && (
                    <>
                        <h2 style={{ color: '#0F9D58' }}>¡Escuela Validada con Éxito!</h2>
                        <p>La escuela ha sido aprobada y se ha enviado un correo electrónico con las credenciales de acceso.</p>
                        <Link to="/" style={{
                            display: 'inline-block',
                            marginTop: '20px',
                            padding: '10px 20px',
                            backgroundColor: '#1A73E8',
                            color: 'white',
                            textDecoration: 'none',
                            borderRadius: '4px'
                        }}>
                            Ir al Inicio
                        </Link>
                    </>
                )}

                {status === 'error' && (
                    <>
                        <h2 style={{ color: '#D93025' }}>Error</h2>
                        <p>{message}</p>
                        <Link to="/" style={{
                            display: 'inline-block',
                            marginTop: '20px',
                            padding: '10px 20px',
                            backgroundColor: '#1A73E8',
                            color: 'white',
                            textDecoration: 'none',
                            borderRadius: '4px'
                        }}>
                            Ir al Inicio
                        </Link>
                    </>
                )}
            </div>
        </div>
    );
};
