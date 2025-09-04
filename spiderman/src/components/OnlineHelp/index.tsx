import { Fragment, h } from "preact";
import SiteStore from "../../models/SiteStore";
import { InputText } from 'primereact/inputtext';
import { ScrollPanel } from 'primereact/scrollpanel';
import { Skeleton } from 'primereact/skeleton';
import BaseComponent from "../BaseComponent";
import TopBar from "../TopBar";
import SiteModel from "../../models/SiteModel";
import SideBar from "../SideBar";
import SiteConstants from "../../models/SiteConstants";

export class OnlineHelp extends BaseComponent {
    constructor() {
        super();
        this.state = {
            articles: [],
            selectedArticleTitle: '',
            selectedArticleSummary: '',
            selectedArticleAttachments: [],
            searchTerm: '',
            isLoading: true,
            isLoadingArticle: true,
            selectedArticleId: null,
            canCreateTicket: SiteStore.checkFunction(SiteConstants.functions.can_create_support_ticket),
        };
    }

    componentDidMount() {
        this.fetchAllArticle();
    }

    fetchAllArticle = () => {
        SiteStore.getAllArticle((response) => {
            if (response && response.data && response.data.length > 0) {
                this.setState({
                    articles: response.data,
                    isLoading: false
                });
            } else {
                console.error("Failed to fetch articles or no articles found");
                this.setState({ isLoading: false });
            }
        });
    };


    selectArticle = (article) => {
        this.setState({ isLoadingArticle: true });

        SiteStore.getArticleById(article.id, (success, responseData) => {
            if (success) {
                this.setState({
                    selectedArticleId: article.id,
                    selectedArticleTitle: responseData.data.title,
                    selectedArticleSummary: responseData.data.answer || 'No summary available.',
                    isLoadingArticle: false,
                    selectedArticleAttachments: responseData.data.attachments
                });
            } else {
                console.error("Failed to fetch article details");
                this.setState({
                    isLoadingArticle: false
                });
            }
        });
    }

    handleSearchChange = (e) => {
        this.setState({ searchTerm: e.target.value });
    };

    handleSearchClick = () => {
        this.setState({ isLoading: true }, () => {
            this.fetchAllArticle();
        });
    };

    getFilteredArticles() {
        const { searchTerm, articles } = this.state;
        return articles.filter(article => article.title.toLowerCase().includes(searchTerm.toLowerCase()));
    }

    downloadAttachment = async (attachment) => {
        try {
            SiteStore.getZohoFile(attachment.downloadUrl, (success, blob) => {
                if (success) {
                    SiteStore.download(blob, attachment.name);
                } else {
                    console.error("Error downloading file");
                }
            });
        } catch (error) {
            console.error("Error downloading file:", error);
        }
    };

    renderSelectedArticleSkeleton = () => {
        return (
            <div>
                <Skeleton width="80%" height="4rem" className="mb-2" />
                <br />
                <hr className="separator-horizontal" />
                <br />
                <Skeleton width="100%" height="20rem" className="mb-2" />
            </div>
        );
    };

    renderSkeletons = () => {
        return (
            <div className="m-t-10p">
                {[...Array(8)].map((_, index) => (
                    <div key={index} className="flex-center-mb10">
                        {/* <Skeleton shape="circle" size="4rem" className="mr-2" /> */}
                        <div className="flex-1">
                            <Skeleton width="90%" height="30px" className="mb-2 m-l-10p" />
                        </div>
                    </div>
                ))}
            </div>
        );
    };

    render() {
        const { isLoading, searchTerm, selectedArticleTitle, selectedArticleSummary, selectedArticleId, selectedArticleAttachments, isLoadingArticle } = this.state;
        const filteredArticles = this.getFilteredArticles();

        return (
            <div>
                <TopBar selectedMenuItem={SiteModel.pageNames.onlineHelp} />
                {this.state.canCreateTicket && <SideBar selectedMenuItem={SiteModel.pageNames.onlineHelp} />}
                <div className="main-area main-area-padding">
                    <div className="full-height container-flex">
                        <div className="zoho-left-scroll">
                            <div className="search-container">
                                <InputText className="report-dropdown " placeholder={SiteStore.translate("SEARCH_ARTICLE")} type="text" value={searchTerm} onInput={this.handleSearchChange} />
                                {/* <Button className="create-license-btn" label={SiteStore.translate("SEARCH")} onClick={this.handleSearchClick} /> */}
                            </div>

                            <ScrollPanel className="scroll-panel-custom">
                                {isLoading ? this.renderSkeletons() : filteredArticles.length > 0 ? (
                                    <ul className="support-tickets-ul">
                                        {filteredArticles.map((article: any) => (
                                            <div key={article.id} className="ticket-list-item"
                                                style={{ backgroundColor: this.state.selectedArticleId === article.id ? '#D6E4FF' : 'transparent' }}
                                                onClick={() => this.selectArticle(article)}>
                                                {/* <div className="support-ticket-profile-circle"
                                                        style={{ backgroundColor: TokenHelper.getColorFromName(article.owner.name.toUpperCase() || '') }}>
                                                        <span>{article.owner.name.charAt(0).toUpperCase()}</span>
                                                    </div> */}
                                                <li className="p-l-10p">
                                                    {article.title}
                                                </li>
                                            </div>
                                        ))}
                                    </ul>
                                ) : (
                                    <div className="support-tickets-not-found">
                                        <p className="support-tickets-not-selected">{SiteStore.translate("NO_ARTICLES_FOUND")}</p>
                                    </div>
                                )}
                            </ScrollPanel>

                        </div>

                        <div className="flex-70-padding-left-20">
                            <div className="ticket-info">
                                {isLoadingArticle && selectedArticleId ? (
                                    this.renderSelectedArticleSkeleton()
                                ) : selectedArticleId ? (
                                    // Inside your component's render method, adjust the attachment rendering section
                                    <Fragment>
                                        <h3 className="ticket-title">{selectedArticleTitle}</h3>
                                        <hr className="separator-horizontal" />
                                        <p className="m-20p align-items-justify" dangerouslySetInnerHTML={{ __html: selectedArticleSummary }}></p>
                                        {selectedArticleAttachments.length > 0 && <div>
                                            <h4>Attachments:</h4>
                                            <hr className="separator-horizontal" />
                                            {selectedArticleAttachments.map((attachment, index) => (
                                                <div key={index} className="article-attachment-download">
                                                    <img src="/res/icons/24/download.svg" title="Download" alt="Download" className="pointer" onClick={() => this.downloadAttachment(attachment)} />
                                                    {attachment.name}
                                                </div>
                                            ))}
                                        </div>}
                                    </Fragment>

                                ) : (
                                    <p className="support-tickets-not-selected">Select an article to see the details here.</p>
                                )}
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        );
    }
}

export default OnlineHelp;
