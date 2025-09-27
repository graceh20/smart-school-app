

import React, { useState, useEffect, useRef } from 'react';
import { User, AdminUser } from '../types';
import ProfilePage from './ProfilePage';
import * as userService from './services/userService';

// --- TYPE DEFINITIONS ---
interface PostAuthor {
  name: string;
  avatar: string;
  meta: string;
}
interface PostReaction {
  type: 'like' | 'love' | 'laugh';
  count: number;
  userHasReacted: boolean;
}
interface Post {
  id: string;
  author: PostAuthor;
  content: string;
  reactions: PostReaction[];
  totalReactions: number;
  commentsCount: number;
}
interface OnlineUser { id: string; name: string; avatar: string; }
interface Announcement { id: string; title: string; author: string; content: string; }

// --- SVG ICONS ---
const IconFacebook = () => <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="currentColor"><path d="M22.675 0h-21.35c-.732 0-1.325.593-1.325 1.325v21.351c0 .731.593 1.324 1.325 1.324h11.495v-9.294h-3.128v-3.622h3.128v-2.671c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12v9.293h6.116c.73 0 1.323-.593 1.323-1.325v-21.35c0-.732-.593-1.325-1.323-1.325z"/></svg>;
const IconBell = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>;
const IconNavFeed = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor"><path d="M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z"></path></svg>;
const IconNavGroups = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"></path></svg>;
const IconNavEvents = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor"><path d="M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z"></path></svg>;
const IconNavMarketplace = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor"><path d="M18 6h-2c0-2.21-1.79-4-4-4S8 3.79 8 6H6c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-6-2c1.1 0 2 .9 2 2h-4c0-1.1.9-2 2-2zm6 16H6V8h2v2c0 .55.45 1 1 1s1-.45 1-1V8h4v2c0 .55.45 1 1 1s1-.45 1-1V8h2v12z"></path></svg>;
const IconNavMessages = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"></path></svg>;
const IconComposerPhoto = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-500" viewBox="0 0 24 24" fill="currentColor"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"></path></svg>;
const IconComposerVideo = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-500" viewBox="0 0 24 24" fill="currentColor"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"></path></svg>;
const IconComposerAttachment = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-500" viewBox="0 0 24 24" fill="currentColor"><path d="M16.5 6v11.5c0 2.21-1.79 4-4 4s-4-1.79-4-4V5c0-1.38 1.12-2.5 2.5-2.5s2.5 1.12 2.5 2.5v10.5c0 .28-.22.5-.5.5s-.5-.22-.5-.5V6h-1v9.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5V5c0-1.93-1.57-3.5-3.5-3.5S6 3.07 6 5v11.5c0 2.76 2.24 5 5 5s5-2.24 5-5V6h-1z"></path></svg>;
const IconPostOptions = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor"><path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"></path></svg>;
const IconReactionLike = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" viewBox="0 0 24 24" fill="currentColor"><path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z"></path></svg>;
const IconReactionLove = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"></path></svg>;
const IconReactionLaugh = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-2-6h4v-2h-4v2zm-2-4c-.55 0-1 .45-1 1s.45 1 1 1 1-.45 1-1-.45-1-1-1zm4 0c-.55 0-1 .45-1 1s.45 1 1 1 1-.45 1-1-.45-1-1-1z"></path></svg>;
const IconActionLike = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.085a2 2 0 00-1.736.93L5 10m7-10a2 2 0 00-2 2v5" /></svg>;
const IconActionComment = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>;
const IconHamburger = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>;
const IconDotsVertical = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" /></svg>;
const IconUser = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" /></svg>;
const IconMoon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" /></svg>;
const IconSun = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.707.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 100 2h1z" clipRule="evenodd" /></svg>;
const IconTranslate = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M7 2a1 1 0 011 1v1h3a1 1 0 110 2H9.578a18.87 18.87 0 01-1.152 2.839A21.04 21.04 0 0012 11a1 1 0 11-2 0 19.015 19.015 0 01-1.61-3.23.09.09 0 00-.053-.042 22.25 22.25 0 00-4.04 0 .09.09 0 00-.053.042A19.015 19.015 0 012 11a1 1 0 11-2 0c0-1.42.472-2.734 1.257-3.832A20.916 20.916 0 007 2zm9.191 13.99a1 1 0 01-1.414 0l-2.03-2.03a.996.996 0 010-1.414l2.03-2.03a1 1 0 111.414 1.414L15.414 13l1.777 1.778a1 1 0 010 1.414z" clipRule="evenodd" /></svg>;
const IconQuestionMarkCircle = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" /></svg>;
const IconLogout = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" /></svg>;


// --- SAMPLE DATA ---
const sampleOnlineUsersData: OnlineUser[] = [
    { id: 'user1', name: 'Michael Johnson', avatar: 'https://i.pravatar.cc/150?u=michael.johnson' },
    { id: 'user2', name: 'Sarah Brown', avatar: 'https://i.pravatar.cc/150?u=sarah.brown' },
    { id: 'user3', name: 'Robert Williams', avatar: 'https://i.pravatar.cc/150?u=robert.williams' },
    { id: 'user4', name: 'Emma Davis', avatar: 'https://i.pravatar.cc/150?u=emma.davis' },
    { id: 'user5', name: 'Linda Moore', avatar: 'https://i.pravatar.cc/150?u=linda.moore' },
];
const sampleAnnouncementsData: Announcement[] = [
    { id: 'ann1', title: 'Welcome Back to School!', author: 'School Admin', content: 'Glad to have you all back for the new semester!' },
];
const samplePosts: Post[] = [
    {
        id: 'post1',
        author: {
            name: 'Alice Johnson',
            avatar: 'https://i.pravatar.cc/150?u=S001',
            meta: 'Posted 2 hours ago',
        },
        content: 'Excited for the new semester! 🎉 Looking forward to all the new things we will learn. What are you most excited about?',
        reactions: [
            { type: 'like', count: 12, userHasReacted: false },
            { type: 'love', count: 5, userHasReacted: true },
            { type: 'laugh', count: 2, userHasReacted: false },
        ],
        totalReactions: 19,
        commentsCount: 4,
    },
    {
        id: 'post2',
        author: {
            name: 'Dr. Evelyn Reed',
            avatar: 'https://i.pravatar.cc/150?u=headteacher1@school.com',
            meta: 'Admin Announcement・Yesterday at 5:00 PM',
        },
        content: 'A friendly reminder to all students: The science fair sign-up deadline is this Friday. Don\'t miss out on this fantastic opportunity to showcase your projects!',
        reactions: [
            { type: 'like', count: 25, userHasReacted: true },
            { type: 'love', count: 3, userHasReacted: false },
            { type: 'laugh', count: 0, userHasReacted: false },
        ],
        totalReactions: 28,
        commentsCount: 7,
    },
    {
        id: 'post3',
        author: {
            name: 'Bob Williams',
            avatar: 'https://i.pravatar.cc/150?u=S002',
            meta: 'Posted 5 hours ago',
        },
        content: 'Anyone else finding the new physics topic challenging? Could use a study group session before the next quiz. 📚',
        reactions: [
            { type: 'like', count: 8, userHasReacted: false },
            { type: 'love', count: 1, userHasReacted: false },
            { type: 'laugh', count: 0, userHasReacted: false },
        ],
        totalReactions: 9,
        commentsCount: 11,
    }
];

// --- MAIN COMPONENT ---
interface OnlineFeedPageProps {
    user: User;
    onLogout: () => void;
    onBackToDashboard?: () => void;
}

const OnlineFeedPage: React.FC<OnlineFeedPageProps> = ({ user, onLogout, onBackToDashboard }) => {
    const [currentUser, setCurrentUser] = useState(user);
    const [posts, setPosts] = useState<Post[]>(samplePosts);
    const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
    const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(false);
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
    const [isProfilePageOpen, setIsProfilePageOpen] = useState(false);
    const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
    const [isDarkMode, setIsDarkMode] = useState(() => {
        if (typeof window !== 'undefined' && window.localStorage) {
            return localStorage.getItem('theme') === 'dark';
        }
        return false;
    });
    const profileMenuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isDarkMode) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    }, [isDarkMode]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
                setIsProfileMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleReactionClick = (postId: string, reactionType: PostReaction['type']) => {
        setPosts(currentPosts =>
            currentPosts.map(post => {
                if (post.id === postId) {
                    const newReactions = post.reactions.map(r => {
                        if (r.type === reactionType) {
                            return { ...r, userHasReacted: !r.userHasReacted, count: r.userHasReacted ? r.count - 1 : r.count + 1 };
                        }
                        return r;
                    });
                    const total = newReactions.reduce((sum, r) => sum + r.count, 0);
                    return { ...post, reactions: newReactions, totalReactions: total };
                }
                return post;
            })
        );
    };
    
    const navItems = [
        { name: 'Feed', icon: <IconNavFeed />, active: true },
        { name: 'Groups', icon: <IconNavGroups /> },
        { name: 'Events', icon: <IconNavEvents /> },
        { name: 'Marketplace', icon: <IconNavMarketplace /> },
        { name: 'Messages', icon: <IconNavMessages /> },
    ];

    const HelpCenterModal = ({ onClose }: { onClose: () => void }) => {
        const [admin, setAdmin] = useState<AdminUser | null>(null);

        useEffect(() => {
            if (currentUser.schoolId) {
                const allAdmins = userService.getAllAdminUsers();
                const schoolAdmin = allAdmins.find(a => a.role === 'headteacher' && a.assignedSchoolIds.includes(currentUser.schoolId!));
                if (schoolAdmin) {
                    setAdmin(schoolAdmin);
                }
            }
        }, []);

        return (
            <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50 p-4">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md text-gray-900 dark:text-gray-200">
                    <header className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                        <h2 className="text-xl font-bold">Help Center</h2>
                        <button onClick={onClose} className="text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white">&times;</button>
                    </header>
                    <main className="p-6 space-y-4">
                        <p>For any assistance or inquiries, please contact your school administrator.</p>
                        {admin ? (
                            <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-md">
                                <p className="font-semibold">{admin.name}</p>
                                <a href={`mailto:${admin.email}`} className="text-blue-600 dark:text-blue-400 hover:underline">{admin.email}</a>
                            </div>
                        ) : (
                            <p className="text-gray-500 dark:text-gray-400">Administrator contact information is not available at this time.</p>
                        )}
                    </main>
                </div>
            </div>
        );
    };

    const RightSidebarContent = () => (
        <>
            <section>
                <h2 className="font-semibold text-gray-600 dark:text-gray-400 mb-3">Online</h2>
                <ul className="space-y-3">
                    {sampleOnlineUsersData.map(onlineUser => (
                        <li key={onlineUser.id}>
                            <a href="#" className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700">
                                <img src={onlineUser.avatar} alt={onlineUser.name} className="w-9 h-9 rounded-full"/>
                                <span className="font-semibold text-gray-700 dark:text-gray-300">{onlineUser.name.split(' ')[0]}</span>
                            </a>
                        </li>
                    ))}
                </ul>
            </section>
            <section>
                <h2 className="font-semibold text-gray-600 dark:text-gray-400 mb-3">Announcements</h2>
                <div className="bg-white dark:bg-gray-800 rounded-[12px] p-4 border border-[#E9EEF6] dark:border-gray-700 space-y-2">
                    {sampleAnnouncementsData.map(ann => (
                        <div key={ann.id}>
                            <h3 className="font-bold">{ann.title}</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{ann.author}</p>
                            <p className="text-sm mt-1">{ann.content}</p>
                        </div>
                    ))}
                    <a href="#" className="text-blue-600 dark:text-blue-400 font-semibold text-sm pt-2 block">See More</a>
                </div>
            </section>
        </>
    );

    return (
        <div className="bg-[#F3F6FA] dark:bg-gray-900 min-h-screen text-gray-900 dark:text-gray-200 font-sans">
            {/* --- Main Header --- */}
            <header className="bg-[#2D6CDF] h-[72px] sticky top-0 z-40 flex items-center justify-between px-4 md:px-8 text-white shadow-md">
                <div className="flex items-center space-x-4">
                    <button className="xl:hidden" onClick={() => setIsMobileNavOpen(true)} aria-label="Open navigation menu">
                        <IconHamburger />
                    </button>
                    <div className="flex items-center space-x-2">
                        <IconFacebook />
                        <span className="font-bold text-2xl hidden sm:block">School</span>
                    </div>
                </div>
                <div className="flex items-center space-x-2 md:space-x-4">
                    <button className="p-2 rounded-full hover:bg-black/20" aria-label="Notifications">
                        <IconBell />
                    </button>
                    <div className="relative" ref={profileMenuRef}>
                        <button onClick={() => setIsProfileMenuOpen(prev => !prev)} className="rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#2D6CDF] focus:ring-white">
                            <img src={currentUser.avatarUrl || `https://i.pravatar.cc/150?u=${currentUser.studentId}`} alt={currentUser.name} className="w-10 h-10 rounded-full border-2 border-white/50" />
                        </button>
                        {isProfileMenuOpen && (
                            <div className="absolute right-0 mt-2 w-60 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-50 py-1">
                                <button onClick={() => { setIsProfilePageOpen(true); setIsProfileMenuOpen(false); }} className="w-full flex items-center space-x-3 px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">
                                    <IconUser /><span>Profile</span>
                                </button>
                                <div className="flex items-center justify-between px-4 py-2 text-gray-700 dark:text-gray-200">
                                    <div className="flex items-center space-x-3">
                                        {isDarkMode ? <IconMoon/> : <IconSun/>}<span>Dark Mode</span>
                                    </div>
                                    <button onClick={() => setIsDarkMode(!isDarkMode)} className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${isDarkMode ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'}`}>
                                        <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${isDarkMode ? 'translate-x-6' : 'translate-x-1'}`} />
                                    </button>
                                </div>
                                <button className="w-full flex items-center space-x-3 px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">
                                    <IconTranslate /><span>Language</span>
                                </button>
                                <button onClick={() => { setIsHelpModalOpen(true); setIsProfileMenuOpen(false); }} className="w-full flex items-center space-x-3 px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">
                                    <IconQuestionMarkCircle /><span>Help Center</span>
                                </button>
                                <div className="border-t border-gray-200 dark:border-gray-700 my-1"></div>
                                <button onClick={onLogout} className="w-full flex items-center space-x-3 px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">
                                    <IconLogout /><span>Logout</span>
                                </button>
                            </div>
                        )}
                    </div>
                    <button onClick={() => setIsRightSidebarOpen(true)} className="p-2 rounded-full hover:bg-black/20 md:hidden" aria-label="Open sidebar">
                        <IconDotsVertical />
                    </button>
                </div>
            </header>
            
            <div className="relative flex">
                {/* --- Left Navigation --- */}
                <aside className={`fixed xl:sticky top-0 xl:top-[72px] h-screen xl:h-[calc(100vh-72px)] w-[220px] bg-[#F3F6FA] dark:bg-gray-900 flex flex-col transition-transform duration-300 z-50 ${isMobileNavOpen ? 'translate-x-0' : '-translate-x-full'} xl:translate-x-0`}>
                     <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
                        <span className="font-bold text-lg text-gray-800 dark:text-gray-200">Menu</span>
                        <div className="flex items-center space-x-2">
                            {onBackToDashboard &&
                                <button onClick={onBackToDashboard} className="flex items-center space-x-1.5 px-3 py-1.5 bg-blue-600 dark:bg-cyan-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 dark:hover:bg-cyan-700 transition-colors shadow-sm">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                    </svg>
                                    <span>Dashboard</span>
                                </button>
                            }
                            <button onClick={() => setIsMobileNavOpen(false)} className="text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white xl:hidden text-2xl">&times;</button>
                        </div>
                    </div>
                    <nav aria-label="Main Navigation" className="flex-grow overflow-y-auto p-2">
                        <ul>
                            {navItems.map(item => (
                                <li key={item.name}>
                                    <a href="#" className={`flex items-center space-x-4 p-3 h-[56px] rounded-lg text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-200 dark:hover:bg-gray-800 ${item.active ? 'bg-gray-200 dark:bg-gray-800 text-blue-600 dark:text-blue-400' : ''}`}>
                                        <div className={item.active ? 'text-blue-600 dark:text-blue-400' : 'text-gray-600 dark:text-gray-400'}>{item.icon}</div>
                                        <span>{item.name}</span>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </aside>
                {isMobileNavOpen && <div className="fixed inset-0 bg-black/50 z-40 xl:hidden" onClick={() => setIsMobileNavOpen(false)}></div>}

                {/* --- Main Content Area --- */}
                <div className="flex-1 flex justify-center py-8 px-4 md:px-8">
                    <div className="w-full flex justify-center gap-8">
                        {/* --- Center Feed --- */}
                        <main className="w-full max-w-[760px] space-y-4">
                            {/* Composer */}
                            <section className="bg-white dark:bg-gray-800 rounded-[12px] p-4 shadow-sm border border-[#E9EEF6] dark:border-gray-700">
                                <div className="flex items-center space-x-3 pb-3 border-b border-[#E9EEF6] dark:border-gray-700">
                                    <img src={currentUser.avatarUrl || `https://i.pravatar.cc/150?u=${currentUser.studentId}`} alt={currentUser.name} className="w-10 h-10 rounded-full" />
                                    <div className="flex-1 bg-gray-100 dark:bg-gray-700 rounded-full px-4 py-2 text-gray-500 dark:text-gray-400 cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-600">What's on your mind?</div>
                                </div>
                                <div className="flex justify-around pt-3">
                                    <button className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 font-semibold p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"><IconComposerPhoto /><span>Photo</span></button>
                                    <button className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 font-semibold p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"><IconComposerVideo /><span>Video</span></button>
                                    <button className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 font-semibold p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"><IconComposerAttachment /><span>Attachment</span></button>
                                </div>
                            </section>

                            {/* Posts */}
                            {posts.map(post => (
                                <article key={post.id} className="bg-white dark:bg-gray-800 rounded-[12px] p-4 shadow-sm border border-[#E9EEF6] dark:border-gray-700">
                                    <div className="flex justify-between items-start">
                                        <div className="flex items-center space-x-3">
                                            <img src={post.author.avatar} alt={post.author.name} className="w-12 h-12 rounded-full"/>
                                            <div>
                                                <p className="font-semibold text-base">{post.author.name}</p>
                                                <p className="text-sm text-[#6B7280] dark:text-gray-400">{post.author.meta}</p>
                                            </div>
                                        </div>
                                        <button className="text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full p-2" aria-label={`Options for ${post.author.name}'s post`}><IconPostOptions /></button>
                                    </div>
                                    <p className="my-4">{post.content}</p>
                                    <div className="flex justify-between items-center text-sm text-[#6B7280] dark:text-gray-400">
                                        <div className="flex items-center space-x-1">
                                            <div className="flex -space-x-1">
                                                <span className="flex items-center justify-center w-5 h-5 rounded-full bg-blue-500 border-2 border-white dark:border-gray-800"><IconReactionLike /></span>
                                                <span className="flex items-center justify-center w-5 h-5 rounded-full bg-red-500 border-2 border-white dark:border-gray-800"><IconReactionLove /></span>
                                            </div>
                                            <span>{post.totalReactions}</span>
                                        </div>
                                        <span>{post.commentsCount} comments</span>
                                    </div>
                                    <div className="border-t border-[#E9EEF6] dark:border-gray-700 mt-3 pt-2 flex">
                                        <button className="flex-1 flex justify-center items-center p-2 text-gray-600 dark:text-gray-400 font-semibold rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"><IconActionLike /> Like</button>
                                        <button className="flex-1 flex justify-center items-center p-2 text-gray-60