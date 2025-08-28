import 'preact/debug';
import { h, render } from 'preact';
import 'primereact/resources/themes/lara-light-indigo/theme.css';
import 'primereact/resources/primereact.css';
import WebApp from "./components/WebApp";
import ShapeInput from "./components/ShapeInput";
import ClassManagement from "./components/ClassManagement";
import CreateClass from "./pages/CreateClass";
import FoodInput from "./components/FoodInput";
import DeviceAndClassRegistration from "./components/DeviceAndClassRegistration";
import Profile from "./components/Profile";
import SiteStore from './models/SiteStore';
import LanguageDropdown from "./components/LanguageDropdown";
import TopBar from './components/TopBar';
import CurriculumPage from './components/CurriculumPage';
import OnlineHelp from './components/OnlineHelp';
import GettingStarted from './components/GettingStarted';
import SupportTicket from './components/SupportTicket';
import AnnouncementBanner from './components/AnnouncementBanner';
import ClassDetails from './pages/ClassDetails';
import ToolScreen from './components/ToolScreen';
import LessonViewer from './components/Curriculum/LessonView';

if (document.getElementById('app')) {
    render(
        <WebApp />,
        document.getElementById('app')!
    );
}
if (document.getElementById('profile')) {
    render(

        <Profile />,
        document.getElementById('profile')!

    );
}
if (document.getElementById('shape-input')) {
    render(
        <ShapeInput />,
        document.getElementById('shape-input')!
    );
}
if (document.getElementById('food-input')) {
    render(
        <FoodInput />,
        document.getElementById('food-input')!
    );
}
if (document.getElementById('device-class-registration')) {
    render(
        <DeviceAndClassRegistration />,
        document.getElementById('device-class-registration')!
    )
}
if (document.getElementById('manage-class')) {
    let classInfo = (window as any).CLASS_INFO;
    let roster = (window as any).ROSTER;

    render(
        <ClassManagement classInfo={classInfo} roster={roster} />,
        document.getElementById('manage-class')!
    )
}
if (document.getElementById('create-class')) {
    const classInfo = (window as any).CLASS_INFO;
    let projectTypes = [];

    // if class exists, get all project types
    if (classInfo) {
        SiteStore.getProjects(result => {
            projectTypes = result.data.length > 0 ? result.data : [];
            render(
                <CreateClass classInfo={classInfo} projectTypes={projectTypes} />,
                document.getElementById('create-class')!
            )
        });
    } else {
        // if not, get only licensed project types
        SiteStore.getLicensedProjects(result => {
            projectTypes = result.data.length > 0 ? result.data.filter(ele => ele.isLicensed === 1) : [];
            render(
                <CreateClass classInfo={classInfo} projectTypes={projectTypes} />,
                document.getElementById('create-class')!
            )
        });
    }
}

// add language switch dropdown in spiderman and login screens using id => #lang-dropdown
if (document.getElementById('lang-dropdown')) {
    render(
        <LanguageDropdown />,
        document.getElementById('lang-dropdown')!
    );
}

const announcementBannerElement:any = document.getElementById('announcement-banner');
// announcement banner => #announcement-banner
if (announcementBannerElement) {
    const position = announcementBannerElement.getAttribute('position');
    render(
        <AnnouncementBanner position={position} />,
        document.getElementById('announcement-banner')!
    );
}

// add header/tobpar on admin screens using id => #global-topbar
if (document.getElementById('global-topbar')) {
    render(
        <TopBar />,
        document.getElementById('global-topbar')!
    );
}

if (document.getElementById('manage-curriculum')) {
    const classInfo = (window as any).CLASS_INFO;
    render(
        <CurriculumPage classInfo={classInfo} />,
        document.getElementById('manage-curriculum')!
    )
}

if (document.getElementById('class-details')) {
    const classInfo = (window as any).CLASS_INFO;
    render(
        <ClassDetails classInfo={classInfo} />,
        document.getElementById('class-details')!
    )
}

if (document.getElementById('online-help')) {
    render(
        <OnlineHelp />,
        document.getElementById('online-help')!
    )
}

if (document.getElementById('getting-started')) {
    render(
        <GettingStarted />,
        document.getElementById('getting-started')!
    )
}

if (document.getElementById('support-tickets')) {
    render(
        <SupportTicket />,
        document.getElementById('support-tickets')!
    )
}

if (document.getElementById('tools')) {
    const classInfo = (window as any).CLASS_INFO;
    render(
        <ToolScreen classInfo={classInfo} />,
        document.getElementById('tools')!
    )
}

if (document.getElementById('lesson-viewer')) {
    render(
        <LessonViewer />,
        document.getElementById('lesson-viewer')!
    );
}