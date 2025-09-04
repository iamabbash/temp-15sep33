import { Component, h } from "preact";
import React, { RefObject } from 'react';


import { Dropdown } from "primereact/dropdown";
import { Skeleton } from "primereact/skeleton";

import SiteStore from "../../../models/SiteStore";
import "../index.css";
import { PlayCB } from "../types";

interface BuildVidoesProps
{
    on_play: PlayCB,
    mod: any,
    times_viewed: number
}

export class BuildVideos extends Component<BuildVidoesProps, any>
{

    private videoRef: RefObject<HTMLVideoElement>;

    constructor(props)
    {
        super(props);
        this.state = {
            times_viewed: this.props.times_viewed,
            build_videos: null
        };
        this.videoRef = React.createRef<HTMLVideoElement>();
    }

    componentDidMount()
    {
        this.fetchBuildVideos();
    }

    fetchBuildVideos()
    {
        SiteStore.getAllCurriculumDetails((details) =>
        {

            let count = 0;
            let build_videos = details
                .filter(e =>
                {
                    if (e.curriculum_details.build_videos &&
                        e.curriculum_details.build_videos.length > 0) {
                        return true;
                    }
                    return false;
                })
                .map(e =>
                {
                    return {
                        name: e.project_name,
                        value: count++,
                        http_link: e.curriculum_details.build_videos[0]
                    };
                });
            this.setState({
                build_videos: build_videos
            })
        });
    }

    openLink(value)
    {
        this.setState(
            { times_viewed: this.state.times_viewed + 1 }
        );
        this.props.on_play(this.props.mod.mod_key, this.state.build_videos[value].http_link, this.state.build_videos[value].name);
    }

    onMouseEnter()
    {
        if (this.videoRef.current) {
            this.videoRef.current.play();
        }
    }

    onMouseLeave()
    {
        if (this.videoRef.current) {
            this.videoRef.current.pause();
            this.videoRef.current.currentTime = 0;
        }
    }

    render()
    {
        return (
            <div className="tutorial-block" onMouseEnter={() => { this.onMouseEnter() }} onMouseLeave={() => { this.onMouseLeave() }} >
                <h2 className="tools-heading tutorial-index">{this.props.mod.mod_index}</h2>
                <div style="align-self: center; margin-right: 15px;">
                    <video ref={this.videoRef} muted loop class="hover-video">
                        <source src="/media/build-videos.mp4" type="video/mp4" />
                    </video>
                </div>
                <div className="text-container" >
                    <div className="title">{this.props.mod.mod_name}</div>
                    <div className="description ellipsis">{this.props.mod.mod_desc}</div>
                    <div className="tutorial-spacing"></div>
                    {this.state.build_videos ?
                        (<Dropdown
                            onChange={(e) => { this.openLink(e.value); }}
                            style={{ width: "225px" }}
                            optionLabel="name"
                            optionValue="value"
                            options={this.state.build_videos}
                            placeholder="Select a Project"
                            className="w-full md:w-14rem" />) :
                        (<Skeleton height="50px"></Skeleton>)
                    }
                </div>
            </div>
        )
    }

}

export default BuildVideos;
