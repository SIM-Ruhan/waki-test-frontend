import './globals.css';import Navbar from './component/navbar';
import Footer from './component/Footer';
export const metadata={title:'waki-ai | Sales & marketing workspace',description:'Customer conversations, orders and marketing in one workspace.'};

export default function Layout({children}){return <html lang="en">
   
    <body>
        <Navbar/>
        {children}
<Footer/>
</body></html>}
