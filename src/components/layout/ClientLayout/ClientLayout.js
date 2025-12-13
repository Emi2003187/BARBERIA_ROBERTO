import React from 'react';
import { Outlet } from 'react-router-dom';
import ClientNavbar from '../ClientNavBar/ClientNavbar'
import ClientHeader from '../ClientHeader/ClientHeader';
import ClientFooter from '../ClientFooter/ClientFooter';
import styles from '../Layout.module.css';

function ClientLayout() {
    return (
        <div className={styles['layout-container']}>
            <ClientHeader />
            <main>
                <div className={styles['page-content']}>
                    <Outlet /> 
                </div>
            </main>
            <ClientFooter />
        </div>
    );
}

export default ClientLayout;